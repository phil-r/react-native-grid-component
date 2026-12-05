# Changelog

## [3.0.0] - 2026-12-05

- **Breaking:** Requires React Native 0.88 or later and React 19.3 or later.
- The grid reuses prepared rows. When updating items, pass a new outer `data` array (or object for legacy sections), even if only one section changed.
- The effective column count must be a positive integer. `numColumns={0}` still falls back to `itemsPerRow` (default `3`). Changing the count in flat mode remounts the list and resets its scroll position.
- `renderItem` now receives values such as `0`, `false`, and `''`, as well as records with an `__empty` field.
- In a section's last row, `renderPlaceholder` receives the column index for each missing item. Default placeholders take up one column of the current row width, including after a resize.

## [2.0.0] - 2019-05-18

- `FlatList` and `SectionList` are used now 🎉
- **Breaking** `renderSectionHeader` now works as in [SectionList](https://facebook.github.io/react-native/docs/sectionlist#rendersectionheader), you **need** to update this or your section titles will disappear
- _Deprecation_ sectioned grid will no longer support `data` as an object in the future, new format is `[{title, data:[]}, ...]`
- _Deprecation_ `itemsPerRow` is now deprecated in favor of [`numColumns`](https://facebook.github.io/react-native/docs/flatlist#numcolumns)
- [`keyExtractor`](https://facebook.github.io/react-native/docs/sectionlist#keyextractor) prop is needed now
- `itemHasChanged` prop is no longer needed

## [1.1.0] - 2018-05-19

### Changed

- Replace `componentWillReceiveProps` with `getDerivedStateFromProps`
- Bump `peerDependencies` for `react` and `react-native`
