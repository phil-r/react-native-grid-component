import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import Grid from 'react-native-grid-component';

const ITEMS_COUNT = 19;

export default class Simple extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      data: generateRandomColorsArray(ITEMS_COUNT),
      sectioned: false
    };
  }

  _renderItem = (data, index) => (
    <View key={index} style={[{ backgroundColor: data }, styles.item]} />
  );

  _renderPlaceholder = index => <View key={index} style={styles.item} />;

  render() {
    const { data, sectioned } = this.state;
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.list}>
          <Button
            title={sectioned ? 'Show flat grid' : 'Show sectioned grid'}
            onPress={() => this.setState({ sectioned: !sectioned })}
          />
          <Grid
            style={styles.list}
            sections={sectioned}
            renderItem={this._renderItem}
            renderPlaceholder={this._renderPlaceholder}
            data={
              sectioned
                ? [
                    { title: 'First section', data: data.slice(0, 5) },
                    { title: 'Second section', data: data.slice(5, 9) }
                  ]
                : data
            }
            renderSectionHeader={({ section }) => <Text>{section.title}</Text>}
            numColumns={2}
            keyExtractor={(item, index) => index.toString()}
            refreshing={false}
            onRefresh={() => {
              this.setState({ data: generateRandomColorsArray(ITEMS_COUNT) });
            }}
            onEndReached={
              sectioned
                ? undefined
                : () => {
                    this.setState(({ data }) => ({
                      data: [...data, ...generateRandomColorsArray(ITEMS_COUNT)]
                    }));
                  }
            }
          />
        </SafeAreaView>
      </SafeAreaProvider>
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

// Helper functions
// thanks materialuicolors.co
const colors = [
  '#F44336',
  '#E91E63',
  '#9C27B0',
  '#673AB7',
  '#3F51B5',
  '#2196F3',
  '#03A9F4',
  '#00BCD4',
  '#009688',
  '#4CAF50',
  '#8BC34A',
  '#CDDC39',
  '#FFEB3B',
  '#FFC107',
  '#FF9800',
  '#FF5722',
  '#795548',
  '#9E9E9E',
  '#607D8B'
];

function generateRandomColorsArray(length) {
  return Array.from(Array(length)).map(
    () => colors[Math.floor(Math.random() * colors.length)]
  );
}
