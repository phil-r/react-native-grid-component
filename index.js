/**
 * React Native Grid Component
 * https://github.com/phil-r/react-native-grid-component
 */

import React from 'react';
import PropTypes from 'prop-types';
import { StyleSheet, View, FlatList, SectionList } from 'react-native';

// Keep __empty visible to callers, but only the private symbol marks grid padding.
const padding = Symbol('padding');

const chunk = (arr, n) =>
  Array.from(Array(Math.ceil(arr.length / n)), (_, i) =>
    arr.slice(i * n, i * n + n)
  );

const prepareData = (data, col) => {
  const missing = (col - (data.length % col)) % col;
  return [
    ...data,
    ...Array.from(Array(missing)).map(() => ({
      __empty: true,
      [padding]: true
    }))
  ];
};

const prepareSectionedData = (data, col) => {
  if (Array.isArray(data)) {
    return data.map(row => ({
      ...row,
      data: chunk(prepareData(row.data, col), col)
    }));
  } else if (typeof data === 'object') {
    // support of v1
    return Object.keys(data).map(title => ({
      title,
      data: chunk(prepareData(data[title], col), col)
    }));
  }
  return [];
};

export default class Grid extends React.Component {
  static propTypes = {
    itemsPerRow: PropTypes.number,
    numColumns: PropTypes.number,
    renderItem: PropTypes.func.isRequired,
    renderPlaceholder: PropTypes.func,
    data: PropTypes.arrayOf(PropTypes.any).isRequired,
    sections: PropTypes.bool,
    style: PropTypes.object
  };

  static defaultProps = {
    itemsPerRow: 3,
    renderPlaceholder: null,
    sections: false
  };

  state = Grid.getDerivedStateFromProps(this.props, null);

  static getDerivedStateFromProps(props, prevState) {
    const source = props.data;
    const columnProp =
      props.numColumns == null || props.numColumns === 0
        ? 'itemsPerRow'
        : 'numColumns';
    const columns = props[columnProp];
    if (!Number.isInteger(columns) || columns < 1) {
      throw new RangeError(`${columnProp} must be a positive integer`);
    }
    const sectioned = props.sections === true;
    if (
      prevState &&
      prevState.source === source &&
      prevState.columns === columns &&
      prevState.sectioned === sectioned
    ) {
      return null;
    }
    return {
      source,
      columns,
      sectioned,
      data: sectioned
        ? prepareSectionedData(source, columns)
        : prepareData(source, columns)
    };
  }

  _renderPlaceholder = index => {
    if (this.props.renderPlaceholder) {
      return this.props.renderPlaceholder(index);
    }
    const spacer = (
      <View key={index} style={{ width: `${100 / this.state.columns}%` }} />
    );
    // A nested child array scopes its key separately from caller keys in this row.
    return this.props.sections ? [spacer] : spacer;
  };

  _renderItem = ({ item, index }) => {
    if (item !== null && item !== undefined) {
      if (typeof item === 'object' && item[padding]) {
        return this._renderPlaceholder(index);
      }
      return this.props.renderItem(item, index);
    }
  };

  _renderRow = ({ item }) => (
    <View style={styles.row}>
      {item.map((item, index) =>
        item === null || item === undefined
          ? this._renderPlaceholder(index)
          : this._renderItem({ item, index })
      )}
    </View>
  );

  render() {
    /* eslint-disable no-unused-vars */
    const {
      renderPlaceholder,
      renderItem,
      itemsPerRow,
      sections,
      style,
      data,
      numColumns,
      ...props
    } = this.props;
    /* eslint-enable no-unused-vars */

    const { columns } = this.state;

    // Fresh render adapters let pure list cells see new callbacks with cached data.
    return (
      <View style={styles.container}>
        {sections ? (
          <SectionList
            {...props}
            sections={this.state.data}
            numColumns={columns}
            style={[styles.list, style]}
            renderItem={info => this._renderRow(info)}
          />
        ) : (
          <FlatList
            key={columns}
            {...props}
            data={this.state.data}
            numColumns={columns}
            style={[styles.list, style]}
            renderItem={info => this._renderItem(info)}
          />
        )}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  list: {
    flex: 1
  },
  row: {
    justifyContent: 'space-around',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    flex: 1
  }
});
