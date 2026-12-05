const { expect, mock, test } = require('bun:test');
const React = require('react');

// Stub native views; run the component's real JSX and list callbacks.
const native = {
  StyleSheet: { create: styles => styles },
  View: 'View',
  FlatList: 'FlatList',
  SectionList: 'SectionList'
};
mock.module('react-native', () => native);
const Grid = require('./index').default;

function renderGrid(props) {
  return new Grid({
    ...Grid.defaultProps,
    renderItem: (item, index) => `${index}: ${JSON.stringify(item)}`,
    ...props
  }).render().props.children;
}

test('FlatList renders falsy values and pads only the partial row', () => {
  const list = renderGrid({
    data: [0, false, ''],
    numColumns: 2,
    renderPlaceholder: index => `placeholder ${index}`
  });

  expect(list.type).toBe(native.FlatList);
  expect(
    list.props.data.map((item, index) => list.props.renderItem({ item, index }))
  ).toStrictEqual(['0: 0', '1: false', '2: ""', 'placeholder 3']);
});

test('SectionList pads only the partial row and keeps row-local indexes', () => {
  const list = renderGrid({
    sections: true,
    data: [{ title: 'Section', data: [0, false, ''] }],
    numColumns: 2,
    renderPlaceholder: index => `placeholder ${index}`
  });

  expect(list.type).toBe(native.SectionList);
  expect(
    list.props.sections[0].data.map(
      (item, index) => list.props.renderItem({ item, index }).props.children
    )
  ).toStrictEqual([
    ['0: 0', '1: false'],
    ['0: ""', 'placeholder 1']
  ]);
});

test('records with __empty render as items alongside synthetic padding', () => {
  const data = [{ __empty: true, id: 'actual-record' }];
  const numColumns = 2;
  const renderPlaceholder = index => `placeholder ${index}`;
  const flat = renderGrid({ data, numColumns, renderPlaceholder });
  const sectioned = renderGrid({
    data: [{ data }],
    sections: true,
    numColumns,
    renderPlaceholder
  });
  const expected = [`0: ${JSON.stringify(data[0])}`, 'placeholder 1'];

  expect(
    sectioned.props.renderItem({ item: sectioned.props.sections[0].data[0] })
      .props.children
  ).toStrictEqual(expected);
  expect(
    flat.props.data.map((item, index) => flat.props.renderItem({ item, index }))
  ).toStrictEqual(expected);
  expect(flat.props.data[1].__empty).toBe(true);
});

test('null and undefined stay blank in FlatList and placeholders in SectionList', () => {
  const data = [null, undefined];
  const renderPlaceholder = index => `placeholder ${index}`;
  const flat = renderGrid({ data, numColumns: 2, renderPlaceholder });
  const sectioned = renderGrid({
    data: [{ data }],
    sections: true,
    numColumns: 2,
    renderPlaceholder
  });

  expect(
    flat.props.data.map((item, index) => flat.props.renderItem({ item, index }))
  ).toStrictEqual([undefined, undefined]);
  expect(
    sectioned.props.sections[0].data.map(
      (item, index) =>
        sectioned.props.renderItem({ item, index }).props.children
    )
  ).toStrictEqual([['placeholder 0', 'placeholder 1']]);
});

test('default placeholder width is a fraction of the row in both lists', () => {
  for (const [columns, width] of [
    [{ numColumns: 2, itemsPerRow: 3 }, '50%'],
    [{ itemsPerRow: 4 }, '25%']
  ]) {
    const flat = renderGrid({ data: ['a'], ...columns });
    const sectioned = renderGrid({
      data: [{ data: ['a'] }],
      sections: true,
      ...columns
    });
    const flatPlaceholder = flat.props.renderItem({
      item: flat.props.data[1],
      index: 1
    });
    const sectionChildren = sectioned.props.renderItem({
      item: sectioned.props.sections[0].data[0],
      index: 0
    }).props.children;
    const sectionPlaceholder = React.Children.toArray(sectionChildren)[1];

    expect(flatPlaceholder.props.style.width).toBe(width);
    expect(sectionPlaceholder.props.style.width).toBe(width);
  }
});

test('numColumns takes precedence unless zero selects the alias or default', () => {
  for (const [columns, expected] of [
    [{ numColumns: 0 }, 3],
    [{ numColumns: 0, itemsPerRow: 4 }, 4],
    [{ numColumns: 2, itemsPerRow: -1 }, 2]
  ]) {
    const list = renderGrid({ data: ['a'], ...columns });
    expect(list.props.numColumns).toBe(expected);
    expect(list.props.data).toHaveLength(expected);
  }
});

test('invalid effective column counts identify the active prop', () => {
  for (const value of [-1, 1.5, Infinity, NaN]) {
    expect(() => renderGrid({ data: ['a'], numColumns: value })).toThrow(
      /numColumns.*positive integer/i
    );
  }
  for (const value of [0, -1, 1.5, Infinity, NaN, null]) {
    expect(() =>
      renderGrid({ data: ['a'], numColumns: 0, itemsPerRow: value })
    ).toThrow(/itemsPerRow.*positive integer/i);
  }
});

test('SectionList keeps caller keys separate from built-in spacer keys', () => {
  for (const id of [1, '1', 'placeholder-1']) {
    const cell = key => React.createElement(native.View, { key });
    const renderCells = data => {
      const list = renderGrid({
        sections: true,
        data: [{ data }],
        numColumns: 3,
        renderItem: cell
      });
      const { children } = list.props.renderItem({
        item: list.props.sections[0].data[0]
      }).props;
      return React.Children.toArray(children).map(child => child.key);
    };
    const partial = renderCells([id]);
    expect(new Set(partial).size).toBe(3);
    // Adding data to the row must not re-key its existing cell.
    expect(renderCells([id, 'b', 'c'])[0]).toBe(partial[0]);
    expect(partial[0]).toBe(React.Children.toArray([cell(id)])[0].key);
  }
});

// Drive prop updates on the same instance, including React's derived-state step.
function updatingGrid(props) {
  const grid = new Grid({ ...Grid.defaultProps, ...props });
  return changes => {
    grid.props = { ...grid.props, ...changes };
    grid.state = {
      ...grid.state,
      ...Grid.getDerivedStateFromProps(grid.props, grid.state)
    };
    return grid.render().props.children;
  };
}

test('flat data survives callback, style and equivalent column prop updates', () => {
  const update = updatingGrid({
    data: ['a'],
    itemsPerRow: 2,
    renderItem: () => 'original',
    renderPlaceholder: () => 'original placeholder'
  });
  const first = update();
  const equivalent = update({ numColumns: 2, itemsPerRow: 4 });
  expect(equivalent.key).toBe(first.key);
  expect(equivalent.props.data).toBe(first.props.data);
  const next = update({
    style: { flex: 2 },
    extraData: 42,
    renderItem: (item, index) => `${item}:${index}`,
    renderPlaceholder: index => `empty:${index}`
  }).props;
  expect(next.extraData).toBe(42);
  expect(next.renderItem).not.toBe(first.props.renderItem);
  expect(next.data).toBe(first.props.data);
  expect(
    next.data.map((item, index) => next.renderItem({ item, index }))
  ).toEqual(['a:0', 'empty:1']);
  const replaced = update({ data: ['b'] }).props;
  expect(replaced.data).not.toBe(next.data);
  expect(replaced.data[0]).toBe('b');
  const changed = update({ numColumns: undefined });
  expect(changed.key).not.toBe(first.key);
  expect(changed.props.data).toHaveLength(4);
});

test('section rows are reused until the source, effective columns or section mode changes', () => {
  const source = [{ title: 'Section', data: ['a', 'b', 'c'] }];
  const update = updatingGrid({ data: source, numColumns: 2 });
  const flat = update().props;
  const first = update({ sections: true }).props;
  expect(first.sections).not.toBe(flat.data);
  expect(first.sections[0].data[0]).toEqual(['a', 'b']);
  const refreshed = update({
    extraData: 42,
    renderItem: (item, index) => `${item}:${index}`,
    renderPlaceholder: index => `empty:${index}`
  }).props;
  expect(refreshed.extraData).toBe(42);
  expect(refreshed.sections).toBe(first.sections);
  expect(
    refreshed.renderItem({ item: first.sections[0].data[1] }).props.children
  ).toEqual(['c:0', 'empty:1']);
  const wider = update({ numColumns: 3 }).props;
  expect(wider.sections[0].data[0]).toEqual(['a', 'b', 'c']);
  const replaced = update({ data: { Legacy: ['d'] } }).props;
  expect(replaced.sections[0].title).toBe('Legacy');
  expect(replaced.sections[0].data[0]).not.toBe(wider.sections[0].data[0]);
  expect(replaced.sections[0].data[0][0]).toBe('d');
  expect(update().props.sections).toBe(replaced.sections);
});
