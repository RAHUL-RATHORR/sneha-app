import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Screen from '../components/Screen';
import { COLORS, SHADOWS } from '../constants/theme';
import { BOOKINGS_STORAGE_KEY } from '../components/ServiceBookingModal';

export default function BookingsScreen() {
  const navigation = useNavigation();
  const [bookings, setBookings] = useState([]);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem(BOOKINGS_STORAGE_KEY)
        .then((raw) => setBookings(raw ? JSON.parse(raw) : []))
        .catch(() => setBookings([]));
    }, [])
  );

  return (
    <Screen backgroundColor="#F8F9FA">
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <View style={{ width: 36 }} />
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={52} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No bookings yet</Text>
            <Text style={styles.emptySub}>
              Book Installation, Service, or Maintenance from Home screen to see them here.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.typePill}>
                <Text style={styles.typeText}>{item.serviceType}</Text>
              </View>
              <Text style={styles.dateText}>
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>
            <Text style={styles.company}>{item.companyName} • {item.personName}</Text>
            <Text style={styles.meta}>Manufacturer: {item.manufacturer} ({item.contactType})</Text>
            <Text style={styles.meta}>Phone: {item.mobile} | WhatsApp: {item.whatsapp}</Text>
            <Text style={styles.meta}>Location: {item.city}, {item.state}, {item.country}</Text>
            <Text style={styles.req}>{item.requirements}</Text>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  backBtn: { padding: 6 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  list: { padding: 16, paddingBottom: 40 },
  empty: { alignItems: 'center', marginTop: 80, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: '#334155', marginTop: 12 },
  emptySub: { fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 6, lineHeight: 19 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.light,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  typePill: { backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  typeText: { fontSize: 11, fontWeight: '800', color: COLORS.primary },
  dateText: { fontSize: 11, color: '#64748B' },
  company: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  meta: { fontSize: 12, color: '#475569', marginBottom: 2 },
  req: { fontSize: 13, color: '#1E293B', marginTop: 8, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 8 },
});
