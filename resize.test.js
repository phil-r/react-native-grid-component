import Yoga from 'yoga-layout';
const { expect, mock, test } = require('bun:test');
const React = require('react');

mock.module('react-native', () => ({
  StyleSheet: { create: styles => styles },
  Dimensions: { get: () => ({ width: 320 }) },
  View: 'View',
  FlatList: 'FlatList',
  SectionList: 'SectionList'
}));
const Grid = require('./index').default;

// Pass the rendered Views' styles to Yoga. Yoga resolves percentages and flex.
function layoutNode(view) {
  const node = Yoga.Node.create();
  const enums = {
    row: Yoga.FLEX_DIRECTION_ROW,
    wrap: Yoga.WRAP_WRAP,
    'flex-start': Yoga.ALIGN_FLEX_START,
    'space-around': Yoga.JUSTIFY_SPACE_AROUND
  };
  for (const [name, value] of Object.entries(view.props.style)) {
    const setter = `set${name[0].toUpperCase()}${name.slice(1)}`;
    node[setter](enums[value] ?? value);
  }
  React.Children.toArray(view.props.children).forEach((child, index) => {
    node.insertChild(layoutNode(child), index);
  });
  return node;
}

test('resizing a partial section row keeps its cell and default spacer aligned', () => {
  const cell = React.createElement('View', {
    key: 'a',
    style: { flex: 1, height: 20 }
  });
  const grid = new Grid({
    ...Grid.defaultProps,
    sections: true,
    itemsPerRow: 2,
    data: [{ data: ['a'] }],
    renderItem: () => cell
  });
  const list = grid.render().props.children;
  const row = layoutNode(
    list.props.renderItem({ item: list.props.sections[0].data[0] })
  );
  try {
    for (const [containerWidth, cellWidth] of [
      [320, 160],
      [200, 100]
    ]) {
      row.calculateLayout(containerWidth, undefined, Yoga.DIRECTION_LTR);
      expect(row.getChildCount()).toBe(2);
      expect(row.getChild(0).getComputedLayout()).toMatchObject({
        left: 0,
        top: 0,
        width: cellWidth
      });
      expect(row.getChild(1).getComputedLayout()).toMatchObject({
        left: cellWidth,
        top: 0,
        width: cellWidth
      });
    }
  } finally {
    row.freeRecursive();
  }
});
