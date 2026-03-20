import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';

export default function IndexScreen() {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity,     { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(translateY,  { toValue: 0, duration: 900, useNativeDriver: true }),
    ]).start();
    const t = setTimeout(() => router.replace('/map'), 2800);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity, transform: [{ translateY }] }]}>
        <Text style={styles.shield}>🛡️</Text>
        <Text style={styles.title}>SafeHer</Text>
        <Text style={styles.tagline}>Navigate with confidence</Text>
        <View style={styles.divider} />
        <Text style={styles.sub}>Safety-aware routing for every journey</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { alignItems: 'center', paddingHorizontal: 40 },
  shield:  { fontSize: 72, marginBottom: 16 },
  title: {
    ...Typography.xxl,
    fontWeight: Typography.weightExtraBold,
    color: Colors.primary,
    letterSpacing: 2,
  },
  tagline: {
    ...Typography.md,
    color: Colors.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
  divider: {
    width: 40,
    height: 2,
    backgroundColor: Colors.primary,
    borderRadius: 99,
    marginVertical: 20,
    opacity: 0.5,
  },
  sub: {
    ...Typography.sm,
    color: Colors.textDim,
    textAlign: 'center',
  },
});
