import { type ClassDeclaration, Node, Project, type SourceFile, type TypeNode } from 'ts-morph';

import { type Shape, shapeOf, type Shapes } from './type-shape';

function members(shape: Shape, nodes: Node[]) {
	for (const node of nodes) {
		const property = Node.isPropertySignature(node) || Node.isPropertyDeclaration(node);
		const getter = Node.isGetAccessorDeclaration(node);

		if (!property && !getter && !Node.isParameterDeclaration(node)) continue;

		if (Node.isParameterDeclaration(node) && !node.isParameterProperty()) continue;

		if ('getScope' in node && node.getScope() !== 'public') continue;

		if ('isStatic' in node && node.isStatic()) continue;

		const name = node.getName().replace(/^['"]|['"]$/g, '');

		if (name.startsWith('#')) continue;

		const type = getter
			? node.getReturnTypeNode()?.getText() ?? node.getReturnType().getText()
			: node.getTypeNode()?.getText() ?? node.getType().getText();

		shape.fields.set(name, type);
	}
}

function indexedChoices(shape: Shape, node: TypeNode) {
	const type = node.getType();
	const values = type.isUnion()
		? type.getUnionTypes()
		: [type];

	for (const value of values) {
		const literal = value.getLiteralValue();

		if (typeof literal === 'string' || typeof literal === 'number') {
			shape.choices.add(String(literal));
		}
	}
}

function alias(shape: Shape, node: TypeNode): void {
	if (Node.isParenthesizedTypeNode(node))
		return alias(shape, node.getTypeNode());

	if (Node.isIndexedAccessTypeNode(node))
		return indexedChoices(shape, node);

	if (Node.isTypeLiteral(node))
		return members(shape, node.getMembers());

	if (Node.isTypeReference(node)) {
		shape.bases.push(node.getText());

		return;
	}

	if (Node.isIntersectionTypeNode(node) || Node.isUnionTypeNode(node)) {
		for (const part of node.getTypeNodes()) {
			alias(shape, part);
		}
	}

	if (!Node.isLiteralTypeNode(node)) return;

	const literal = node.getLiteral();

	if (Node.isStringLiteral(literal) || Node.isNumericLiteral(literal)) {
		const value = literal.getLiteralValue();

		shape.choices.add(String(value));
	}
}

function constants(file: SourceFile, shapes: Shapes, names: Set<string>) {
	const aliases = file.getTypeAliases().map((declaration) => declaration.getText());

	for (const variable of file.getVariableDeclarations()) {
		const value = variable.getInitializer();

		if (!variable.isExported() || !Node.isAsExpression(value)) continue;

		const object = value.getExpression();

		const constant = value.getTypeNodeOrThrow().getText() === 'const';

		if (!Node.isObjectLiteralExpression(object) || !constant) continue;

		if (aliases.some((text) => text.includes('typeof ' + variable.getName()))) continue;

		const choices = new Set<string>();

		for (const property of object.getProperties()) {
			if (!Node.isPropertyAssignment(property)) continue;

			const literal = property.getInitializer();

			if (Node.isStringLiteral(literal)) {
				choices.add(literal.getLiteralValue());
			}
		}

		if (!choices.size || choices.size !== object.getProperties().length) continue;

		names.add(variable.getName());
		const shape = shapeOf(shapes, variable.getName());

		for (const value of choices) {
			shape.choices.add(value);
		}
	}
}

function classFields(shape: Shape, declaration: ClassDeclaration) {
	const base = declaration.getExtends();

	if (base) {
		shape.bases.push(base.getText());
	}

	for (const constructor of declaration.getConstructors()) {
		members(shape, constructor.getParameters());
	}
}

function declarations(file: SourceFile, shapes: Shapes, names: Set<string>) {
	for (const declaration of file.getStatements()) {
		const object = Node.isInterfaceDeclaration(declaration) ||
			Node.isClassDeclaration(declaration);

		if (!object && !Node.isTypeAliasDeclaration(declaration)) continue;

		const name = declaration.getName();

		if (!name) continue;

		if (declaration.isExported()) {
			names.add(name);
		}

		const shape = shapeOf(shapes, name);

		shape.parameters = declaration.getTypeParameters().map((parameter) => parameter.getName());

		if (Node.isTypeAliasDeclaration(declaration)) {
			alias(shape, declaration.getTypeNodeOrThrow());
			continue;
		}

		members(shape, declaration.getMembers());

		if (Node.isInterfaceDeclaration(declaration)) {
			shape.bases.push(...declaration.getExtends().map((base) => base.getText()));
		} else {
			classFields(shape, declaration);
		}
	}
}

export function webTypes(files: SourceFile[]) {
	const shapes = new Map<string, Shape>();
	const names = new Set<string>();

	for (const file of files) {
		declarations(file, shapes, names);
		constants(file, shapes, names);

		for (const declaration of file.getEnums()) {
			if (!declaration.isExported()) continue;

			const name = declaration.getName();
			const shape = shapeOf(shapes, name);

			names.add(name);

			for (const member of declaration.getMembers()) {
				const value = member.getValue() ?? member.getName();

				shape.choices.add(String(value));
			}
		}
	}

	return { shapes, names };
}

export function payloadShape(payload: string) {
	const project = new Project({ useInMemoryFileSystem: true });
	const file = project.createSourceFile('event.ts', 'type Payload = ' + payload);
	const shape = shapeOf(new Map(), 'Payload');

	alias(shape, file.getTypeAliases()[0].getTypeNodeOrThrow());

	return shape;
}
