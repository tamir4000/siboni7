import React, { type ReactNode } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';
import { colors, spacing } from './theme';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
}

/**
 * Hebrew/RTL apps still want a consistent root layout, so this wraps the
 * SafeAreaView + optional scroll. Screens compose layout themselves; we just
 * give them the dark background and edge insets.
 */
export function Screen({ children, scroll = false, padded = true }: ScreenProps) {
  const inner = padded ? <View style={styles.inner}>{children}</View> : children;
  return (
    <SafeAreaView style={styles.root}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={padded ? styles.inner : undefined}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  inner: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.lg,
  },
});
