# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- HVS-390 support, with both MEs. Choose it in the configuration.
- Variables for the program and preview source on the HVS-100/110 and HVS-390.
- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.

### Fixed

- The module connects again by itself after the connection is lost, or when the switcher was off.
- Reconnect connects right away, and works when the switcher is not connected.
- A log message explains when an action is not supported by the chosen model.

## [1.2.6]

- Last release for Companion 2.
