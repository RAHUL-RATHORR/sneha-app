import React, { useState, useEffect } from 'react';
import CachedImage from '../components/CachedImage';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Modal, ScrollView, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import { COLORS, SHADOWS } from '../constants/theme';
import { getAchievementsData } from '../api/services';
import { useLanguage } from '../context/LanguageContext';

export default function AchievementsScreen() {
  const { t } = useLanguage();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(null);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const data = await getAchievementsData();
        if (data && data.achievement) {
          const basePath = data.paths?.achievement_image 
            ? `https://snehagraphicssolutions.com/public${data.paths.achievement_image}` 
            : 'https://snehagraphicssolutions.com/public/img/uploads/achievements/';
            
          const formatted = data.achievement.map(item => ({
            id: item.achievements_id.toString(),
            name: item.achievements_name,
            image: basePath + item.achievements_image
          }));
          setAchievements(formatted);
        }
      } catch (error) {
        console.error("Error fetching achievements:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAchievements();
  }, []);

  if (loading) {
    return (
      <Screen backgroundColor="#F8F9FA">
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="#F8F9FA">
      <View style={styles.container}>

        
        <FlatList
          key="achievements-grid-2"
          data={achievements}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          ListHeaderComponent={
            <View style={styles.heroCard}>
              <View style={styles.trophyCircle}>
                <Ionicons name="trophy" size={28} color="#FBBF24" />
              </View>
              <Text style={styles.headerTitle}>{t('ourAchievements')}</Text>
              <Text style={styles.headerSubtitle}>
                {t('achievementsSub')}
              </Text>
              <View style={styles.hintPill}>
                <Ionicons name="expand-outline" size={13} color="#CBD5E1" />
                <Text style={styles.hintText}>{t('tapToZoom')}</Text>
              </View>
            </View>
          }
          renderItem={({ item, index }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => setSelectedIndex(index)}
            >
              <View style={styles.imageWrap}>
                <CachedImage source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
                <View style={styles.zoomIcon}>
                  <Ionicons name="expand-outline" size={14} color="#FFFFFF" />
                </View>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>{t('noAchievements')}</Text>
          }
        />

        <Modal
          visible={selectedIndex !== null}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedIndex(null)}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedIndex(null)}>
              <Ionicons name="close" size={26} color="#FFFFFF" />
            </TouchableOpacity>
            {selectedIndex !== null && (
              <FlatList
                data={achievements}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                initialScrollIndex={selectedIndex}
                getItemLayout={(_, idx) => ({
                  length: SCREEN_WIDTH,
                  offset: SCREEN_WIDTH * idx,
                  index: idx,
                })}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <View style={{ width: SCREEN_WIDTH, flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ScrollView
                      style={{ width: SCREEN_WIDTH, flex: 1 }}
                      contentContainerStyle={styles.zoomContainer}
                      maximumZoomScale={3}
                      minimumZoomScale={1}
                      centerContent
                      showsHorizontalScrollIndicator={false}
                      showsVerticalScrollIndicator={false}
                    >
                      <CachedImage
                        source={{ uri: item.image }}
                        style={styles.zoomImage}
                        resizeMode="contain"
                      />
                    </ScrollView>
                    {item.name ? <Text style={styles.modalCaption}>{item.name}</Text> : null}
                  </View>
                )}
              />
            )}
          </View>
        </Modal>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  listContainer: {
    paddingBottom: 40,
    paddingTop: 10,
  },
  row: {
    justifyContent: 'space-between',
  },
  heroCard: {
    backgroundColor: '#142B48',
    borderRadius: 20,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
    marginBottom: 18,
    ...SHADOWS.medium,
  },
  trophyCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(251, 191, 36, 0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#CBD5E1',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 12,
  },
  hintPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 6,
  },
  hintText: {
    fontSize: 11,
    color: '#E2E8F0',
    fontWeight: '600',
  },
  card: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.light,
  },
  imageWrap: {
    width: '100%',
    height: 150,
    backgroundColor: '#E2E8F0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  zoomIcon: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardFooter: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
  },
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 18,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.darkGray,
    marginTop: 40,
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 48,
    right: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  zoomImage: {
    width: '100%',
    height: 420,
  },
  modalCaption: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 24,
    paddingBottom: 36,
  },
});
