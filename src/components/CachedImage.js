import React from 'react';
import { Image as ExpoImage } from 'expo-image';

const RESIZE_MODE_MAP = {
  cover: 'cover',
  contain: 'contain',
  stretch: 'fill',
  center: 'none',
};

/**
 * Drop-in replacement for React Native's Image using expo-image
 * with memory + disk caching for fast image loading.
 */
export default function CachedImage({
  source,
  style,
  resizeMode = 'cover',
  contentFit,
  transition = 150,
  ...rest
}) {
  const fit = contentFit || RESIZE_MODE_MAP[resizeMode] || 'cover';

  return (
    <ExpoImage
      source={source}
      style={style}
      contentFit={fit}
      cachePolicy="memory-disk"
      transition={transition}
      {...rest}
    />
  );
}
