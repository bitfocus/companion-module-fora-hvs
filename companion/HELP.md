# FOR-A Hanabi video switchers

Controls FOR-A HVS video switchers over the network, with the same undocumented protocol as their web interface. A software update of the switcher can therefore break this module.

## Configuration

- **Model**
  - **HVS 100/110**
  - **HVS 390**: both MEs
  - **HVS 2000**
- **Address**: the IP address or hostname of the switcher.

The module connects again by itself when the connection is lost.

## Actions

- **Set ME** and **Set AUX**: choose the source of an ME or AUX
- **Transition ME** and **Transition Key**: cut or auto
- **Recall Event**: not on the HVS 2000
- **Recall Macro**
- **Set MELite**, **Transition MELite** and **Transition Flex Key**: HVS 2000 only
- **Reboot Switcher**: not on the HVS 2000. The module connects again after two minutes.
- **Reconnect**
- **Send Custom Command**: the switcher may drop the connection when it does not understand the command.

## Variables

The values are filled in once the switcher reports them.

- `event_recall`: the last recalled event. On the HVS 2000 these are `global_event_recall` and `me_1_event_recall`, and the same for the other MEs.
- `me_1_key_1`: whether the key is on air (on or off), and the same for the other MEs and keys. On the HVS 100/110, keys 3 and 4 are DSK 1 and 2.
- `flex_key_1` to `flex_key_4`: HVS 2000 only
- `me_1_pgm_a` and `me_1_prv_b`: number of the program and preview source, on the HVS 100/110 and HVS 390
- `me_1_key_1_dve`: whether the DVE of the key is on, HVS 390 only
