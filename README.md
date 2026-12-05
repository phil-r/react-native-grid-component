# :black_square_button: react-native-grid-component

[![NPM version](http://img.shields.io/npm/v/react-native-grid-component.svg?style=flat)](https://www.npmjs.com/package/react-native-grid-component)
[![CI](https://github.com/phil-r/react-native-grid-component/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/phil-r/react-native-grid-component/actions/workflows/ci.yml)

Easy to use grid component for your [react-native](https://github.com/facebook/react-native/) project. Supports iOS and Android.

Based on [react-native framework](https://github.com/facebook/react-native/) by Facebook.

## Installation

This version requires React Native 0.88 or later and React 19.3 or later.

In your React Native app, run:

```sh
bun add react-native-grid-component
```

If your app uses npm, run `npm install react-native-grid-component` instead.

## Run the Expo demo

Use Bun 1.4.5 to install dependencies and Node.js 24.x (24.3.0 or later in that line) to run the Expo CLI. On macOS or Linux, start from the repository root:

```sh
cd example
bun install --frozen-lockfile
bun run install-grid
bun run start
```

`install-grid` packs the library from this checkout and installs the tarball into the demo without changing its manifest or lockfile. It does not publish anything.

Press `i` for the iOS Simulator (macOS with Xcode) or `a` for a running Android emulator. Use an Expo Go version that supports SDK 58. In the demo, tap **Show sectioned grid** to switch between flat and sectioned data.

After editing the library, stop Expo and run these commands from `example/` to replace the installed copy and clear Metro's cache:

```sh
bun run install-grid
bun run start --clear
```

![android low](https://cloud.githubusercontent.com/assets/577316/18456263/d6b977e2-794f-11e6-878f-5737355111ac.gif) ![ios low](https://cloud.githubusercontent.com/assets/577316/18456262/d6b7a39a-794f-11e6-8587-06757dc42e14.gif)

## Usage

```js
import React, { Component } from 'react';
import { StyleSheet, View } from 'react-native';

import Grid from 'react-native-grid-component';

class Simple extends Component {
  _renderItem = (data, i) => (
    <View style={[{ backgroundColor: data }, styles.item]} key={i} />
  );

  _renderPlaceholder = i => <View style={styles.item} key={i} />;

  render() {
    return (
      <Grid
        style={styles.list}
        renderItem={this._renderItem}
        renderPlaceholder={this._renderPlaceholder}
        data={['black', 'white', 'red', 'green', 'blue']}
        numColumns={2}
      />
    );
  }
}

const styles = StyleSheet.create({
  item: {
    flex: 1,
    height: 160,
    margin: 1
  },
  list: {
    flex: 1
  }
});
```

For a sectioned grid, set `sections` and pass an array of section objects as `data`, for example `[{ title: 'Warm', data: ['red', 'orange'] }]`. Use `renderSectionHeader` to display the section title.

Treat `data` as immutable. The grid reuses prepared rows while the `data` reference, effective column count, and section mode are unchanged. When editing items inside a section, pass a new outer `data` reference too.

Changing the effective column count in flat mode remounts the inner `FlatList`, so its scroll position is not preserved.

## Props

| Name                           | propType                                       | description                                                                                                 |
| ------------------------------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `data` _required_              | Array                                          | Array that will be used to render items                                                                     |
| `renderItem` _required_        | func `(data: any, i: number) => React$Element` | function that accepts data and returns React Element that will be rendered for each `data` item             |
| `renderPlaceholder` _optional_ | func `(i: number) => React$Element`            | function that returns placeholder React Elements that ere rendered to fill the space at the end of the grid |
| `numColumns` _optional_        | number                                         | positive integer; omit or pass 0 to use `itemsPerRow` (default 3)                                           |
| `keyExtractor` _optional_      | func `(item: object, index: number) => string` | [see docs](https://facebook.github.io/react-native/docs/flatlist#keyextractor)                              |
| `sections` _optional_          | bool                                           | switches internal implementation to [SectionList](https://facebook.github.io/react-native/docs/sectionlist) |

Also see [FlatList](https://facebook.github.io/react-native/docs/flatlist#props) props or [SectionList](https://facebook.github.io/react-native/docs/sectionlist#props) props(if you set `sections` to true)

## Development checks

With Bun 1.4.5 and Node.js 24 installed, run the Oxlint, formatting and test checks from the repository root:

```sh
bun install --frozen-lockfile
bun run lint
bun run format:check
bun run test
```

Run `bun run format` to apply `bun fmt` to the same JavaScript files that lint checks. `bun run format:check` checks those files without rewriting them.

## See also

- [React Native Looped Carousel](https://github.com/appintheair/react-native-looped-carousel)
- [React Native Buyscreen](https://github.com/appintheair/react-native-buyscreen)

## ISC License (ISC)

Copyright (c) 2016-2019, Phil Rukin <mailto:<philipp@rukin.me>>

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
