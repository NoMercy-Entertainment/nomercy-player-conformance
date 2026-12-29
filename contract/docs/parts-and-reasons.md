<!-- Generated from contract/source. Do not edit. -->

# Parts and reasons

## Parts of a source

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `container` | The file or stream format around the picture and the sound. | yes | yes | yes | yes | yes |
| `video_decoder` | What turns the video data into pictures. | yes | yes | yes | yes | yes |
| `screen` | What shows the picture. | yes | yes | yes | yes | yes |
| `sound_decoder` | What turns the sound data into samples. | yes | yes | yes | yes | yes |
| `sound_output` | What plays the sound out. | yes | yes | yes | yes | yes |
| `line` | The network between the server and the player. | yes | yes | yes | yes | yes |

## Other places an error can sit

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `server` | The server that gives the source. | yes | yes | yes | yes | yes |
| `engine` | The engine that plays the source. | yes | yes | yes | yes | yes |

## Reasons: codec

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `video_codec_missing` | Nothing here can decode this kind of video. | yes | yes | yes | yes | yes |
| `sound_codec_missing` | Nothing here can decode this kind of sound. | yes | yes | yes | yes | yes |

## Reasons: property

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `container_unsupported` | The container cannot be read. | yes | yes | yes | yes | yes |
| `video_profile_unsupported` | The video profile is one the decoder does not have. | yes | yes | yes | yes | yes |
| `video_chroma_unsupported` | The color sampling of the video cannot be decoded. | yes | yes | yes | yes | yes |
| `video_bit_depth_unsupported` | The video uses more bits per color than the decoder takes. | yes | yes | yes | yes | yes |
| `video_hdr_format_unsupported` | The decoder does not know this kind of HDR. | yes | yes | yes | yes | yes |
| `video_size_unsupported` | The picture is larger than the decoder takes. | yes | yes | yes | yes | yes |
| `video_frame_rate_unsupported` | There are more pictures per second than the decoder takes. | yes | yes | yes | yes | yes |
| `video_level_unsupported` | The video level is above what the decoder takes. | yes | yes | yes | yes | yes |
| `video_bitrate_unsupported` | The video carries more data per second than the decoder takes. | yes | yes | yes | yes | yes |
| `video_interlaced_unsupported` | The decoder cannot play interlaced video. | yes | yes | yes | yes | yes |
| `screen_no_hdr` | The screen has no HDR. | yes | yes | yes | yes | yes |
| `screen_hdr_format_unsupported` | The screen does not show this kind of HDR. | yes | yes | yes | yes | yes |
| `sound_version_unsupported` | This version of the sound format cannot be decoded. | yes | yes | yes | yes | yes |
| `sound_channels_unsupported` | The sound has more channels than the decoder takes. | yes | yes | yes | yes | yes |
| `sound_sample_rate_unsupported` | The decoder does not take this sample rate. | yes | yes | yes | yes | yes |
| `sound_bit_depth_unsupported` | The decoder does not take this many bits per sample. | yes | yes | yes | yes | yes |
| `output_passthrough_unsupported` | The output cannot take this sound untouched. | yes | yes | yes | yes | yes |
| `output_channels_unsupported` | The output has fewer channels than the sound needs. | yes | yes | yes | yes | yes |
| `output_sample_rate_unsupported` | The output does not take this sample rate. | yes | yes | yes | yes | yes |
| `video_property_unsupported` | The video decoder refuses a property not listed here. | yes | yes | yes | yes | yes |
| `screen_property_unsupported` | The screen refuses a property not listed here. | yes | yes | yes | yes | yes |
| `sound_property_unsupported` | The sound decoder refuses a property not listed here. | yes | yes | yes | yes | yes |
| `output_property_unsupported` | The sound output refuses a property not listed here. | yes | yes | yes | yes | yes |

## Reasons: combination

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `container_codec_pair_unsupported` | This codec cannot be played inside this container. | yes | yes | yes | yes | yes |
| `video_combination_unsupported` | Each video property works alone, not all of them together. | yes | yes | yes | yes | yes |
| `sound_combination_unsupported` | Each sound property works alone, not all of them together. | yes | yes | yes | yes | yes |
| `measured_decode_error` | Playing it here ended in a decode error. | yes | yes | yes | yes | yes |
| `measured_black_picture` | Playing it here showed a black picture. | yes | yes | yes | yes | yes |
| `measured_no_sound` | Playing it here gave no sound. | yes | yes | yes | yes | yes |

## Reasons: now

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `device_hot` | The device is too warm for this now. | yes | yes | yes | yes | yes |
| `device_busy` | The processor is too busy for this now. | yes | yes | yes | yes | yes |
| `power_saving` | Power saving is on. | yes | yes | yes | yes | yes |
| `low_memory` | There is too little free memory now. | yes | yes | yes | yes | yes |
| `decoders_in_use` | Every decoder is taken now. | yes | yes | yes | yes | yes |
| `screen_hdcp_missing` | The screen connection lacks the copy protection the source needs. | yes | yes | yes | yes | yes |
| `turned_off_by_user` | The viewer turned this off in the settings. | yes | yes | yes | yes | yes |
| `output_in_use` | Another app holds the sound output. | yes | yes | yes | yes | yes |
| `line_too_slow` | The network is too slow for this now. | yes | yes | yes | yes | yes |

## Reasons: accepted

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `system_says_smooth` | The system says this plays smoothly. | yes | yes | yes | yes | yes |
| `system_says_yes` | The system says this plays, and no more. | yes | yes | yes | yes | yes |
| `system_says_rough` | The system says this plays with dropped pictures. | yes | yes | yes | yes | yes |
| `no_decoder_chip` | This plays, and the processor does the decoding. | yes | yes | yes | yes | yes |
| `measured_smooth` | It played smoothly here before. | yes | yes | yes | yes | yes |
| `measured_dropped_frames` | It played here before and dropped pictures. | yes | yes | yes | yes | yes |
| `screen_shows_range` | The screen shows the full range of the source. | yes | yes | yes | yes | yes |
| `screen_shows_base_range` | The screen shows the plain layer under the HDR layer. | yes | yes | yes | yes | yes |
| `screen_range_mapped` | The picture is mapped down to what the screen shows. | yes | yes | yes | yes | yes |
| `output_plays` | The output plays the sound. | yes | yes | yes | yes | yes |
| `output_passthrough` | The sound goes to the output untouched. | yes | yes | yes | yes | yes |
| `output_bit_perfect` | Every sample reaches the output unchanged. | yes | yes | yes | yes | yes |
| `output_resampled` | The sample rate is changed for the output. | yes | yes | yes | yes | yes |
| `output_downmixed` | The channels are mixed down for the output. | yes | yes | yes | yes | yes |
| `line_fits` | The network is fast enough. | yes | yes | yes | yes | yes |

## Reasons: unknown

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `system_no_answer` | The system gave no answer. | yes | yes | yes | yes | yes |
| `system_unreliable` | The system gives answers here that are not to be trusted. | yes | yes | yes | yes | yes |
| `source_value_missing` | The source does not say the value that was needed. | yes | yes | yes | yes | yes |
| `line_not_measured` | The network speed is not measured yet. | yes | yes | yes | yes | yes |

## Reasons: fault

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `network_unreachable` | No server answered. | yes | yes | yes | yes | yes |
| `source_missing` | The server has no such source. | yes | yes | yes | yes | yes |
| `source_corrupt` | The source is damaged. | yes | yes | yes | yes | yes |
| `source_protected` | The source is protected and cannot be unlocked here. | yes | yes | yes | yes | yes |
| `access_denied` | The server refuses this viewer. | yes | yes | yes | yes | yes |
| `server_error` | The server failed. | yes | yes | yes | yes | yes |
| `server_busy` | The server asks to try later. | yes | yes | yes | yes | yes |
| `server_cannot_make` | The server cannot make a version that was asked for. | yes | yes | yes | yes | yes |
| `offer_stale` | The list of versions is no longer true. | yes | yes | yes | yes | yes |
| `stopped_by_user` | The viewer stopped it. | yes | yes | yes | yes | yes |
| `engine_failed` | The playing engine failed. | yes | yes | yes | yes | yes |
| `unexplained_error` | It failed and nothing says why. | yes | yes | yes | yes | yes |
| `nothing_left` | No version is left to try. | yes | yes | yes | yes | yes |

## Fields of an error event

| name | meaning | web | native |
|---|---|---|---|
| `code` | What went wrong, as a stable word. | `error.code` | `code` |
| `message` | A sentence for a developer. | `error.message` | `message` |
| `severity` | How bad it is, from information to fatal. | `severity` | `severity` |
| `scope` | Which part of the player raised it. | `scope` | `scope` |
| `reason` | Why playback failed; absent when nothing says so. | `error.reason` | `reason` |
| `suggestion` | What a developer can do about it. | `error.suggestion` | `suggestion` |
| `facts` | What the player knew at that moment. | `error.context` | `context` |
| `where` | The place it happened, the same value as `scope`. | `where` | `where` |
| `count` | How often the same failure came in a row, in a report. | `count` | `count` |
| `traceId` | The id of the server answer, to find it in the server log. | `traceId` | `traceId` |
