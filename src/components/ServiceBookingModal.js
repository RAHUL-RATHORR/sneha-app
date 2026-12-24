import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SHADOWS } from '../constants/theme';
import { submitInquiry } from '../api/services';

export const BOOKINGS_STORAGE_KEY = '@service_bookings';

const MANUFACTURERS = [
  'Select Manufacturer',
  'Komori',
  'MAN Roland',
  'Heidelberg',
  'KBA',
  'RMGT Ryobi',
  'Shinohara',
  'Sakurai',
  'Adast',
  'akiyama',
  'Ryobi',
  'Mitsubishi',
  'Bestech',
  'Bobst',
  'Planeta',
  'Polar Paper Cutting',
  'Perfacta cutting machine',
  'Sypa cutting machine',
  'Wohlenberg cutting machine',
  'MULLER MARTINI',
  'abedic',
  'polar 115',
  'polar 92 EM',
  'polar 92',
];

const CONTACT_TYPES = ['Select Type', 'Printer', 'Dealer', 'Other - Please Specify'];

export default function ServiceBookingModal({ visible, serviceTitle, onClose, onSuccess }) {
  const [companyName, setCompanyName] = useState('');
  const [personName, setPersonName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [manufacturer, setManufacturer] = useState('Select Manufacturer');
  const [whatsapp, setWhatsapp] = useState('');
  const [contactType, setContactType] = useState('Select Type');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [country, setCountry] = useState('');
  const [requirements, setRequirements] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [dropdownConfig, setDropdownConfig] = useState(null);
  const ddListRef = useRef(null);

  useEffect(() => {
    if (dropdownConfig) {
      setTimeout(() => {
        ddListRef.current?.flashScrollIndicators?.();
      }, 100);
    }
  }, [dropdownConfig]);

  const resetForm = () => {
    setCompanyName('');
    setPersonName('');
    setEmail('');
    setMobile('');
    setManufacturer('Select Manufacturer');
    setWhatsapp('');
    setContactType('Select Type');
    setCity('');
    setStateName('');
    setCountry('');
    setRequirements('');
  };

  const handleSubmit = async () => {
    if (
      !companyName.trim() ||
      !personName.trim() ||
      !email.trim() ||
      !mobile.trim() ||
      manufacturer === 'Select Manufacturer' ||
      !whatsapp.trim() ||
      contactType === 'Select Type' ||
      !city.trim() ||
      !stateName.trim() ||
      !country.trim() ||
      !requirements.trim()
    ) {
      Alert.alert('Missing Fields', 'Please fill in all required (*) fields.');
      return;
    }

    setSubmitting(true);
    try {
      const contactTypeId =
        contactType === 'Printer' ? '1' : contactType === 'Dealer' ? '2' : '3';

      try {
        await submitInquiry({
          contact_name: companyName.trim(),
          contact_person: personName.trim(),
          contact_email: email.trim(),
          contact_mobile: mobile.trim(),
          contact_whatsapp: whatsapp.trim(),
          contact_type: contactTypeId,
          contact_city: city.trim(),
          contact_state: stateName.trim(),
          contact_country: country.trim(),
          contact_message: `[${serviceTitle} | ${manufacturer}] ${requirements.trim()}`,
          contact_form_type: 1,
          service_type: serviceTitle,
          manufacturer,
        });
      } catch (apiErr) {
        console.log('[ServiceBooking API info]:', apiErr?.response?.data || apiErr?.message || apiErr);
      }

      const existingRaw = await AsyncStorage.getItem(BOOKINGS_STORAGE_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const newBooking = {
        id: Date.now().toString(),
        serviceType: serviceTitle,
        companyName: companyName.trim(),
        personName: personName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        manufacturer,
        whatsapp: whatsapp.trim(),
        contactType,
        city: city.trim(),
        state: stateName.trim(),
        country: country.trim(),
        requirements: requirements.trim(),
        createdAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify([newBooking, ...existing]));
      resetForm();
      onClose();
      if (onSuccess) onSuccess();
    } catch {
      Alert.alert('Error', 'Could not save booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{serviceTitle}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.formBody}>
            <View style={styles.row2}>
              <View style={styles.half}>
                <Text style={styles.label}>Company Name <Text style={styles.req}>*</Text></Text>
                <TextInput style={styles.input} value={companyName} onChangeText={setCompanyName} />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Person Name <Text style={styles.req}>*</Text></Text>
                <TextInput style={styles.input} value={personName} onChangeText={setPersonName} />
              </View>
            </View>

            <View style={styles.row2}>
              <View style={styles.half}>
                <Text style={styles.label}>Email Address <Text style={styles.req}>*</Text></Text>
                <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Mobile Number <Text style={styles.req}>*</Text></Text>
                <TextInput style={styles.input} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" />
              </View>
            </View>

            <Text style={styles.label}>Manufacturer <Text style={styles.req}>*</Text></Text>
            <TouchableOpacity
              style={styles.selectBtn}
              activeOpacity={0.75}
              onPress={() =>
                setDropdownConfig({
                  title: 'Select Manufacturer',
                  options: MANUFACTURERS.slice(1),
                  selected: manufacturer,
                  onSelect: setManufacturer,
                })
              }
            >
              <Text style={[styles.selectText, manufacturer === 'Select Manufacturer' && { color: '#94A3B8' }]} numberOfLines={1}>
                {manufacturer}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#64748B" />
            </TouchableOpacity>

            <View style={styles.row2}>
              <View style={styles.half}>
                <Text style={styles.label}>Whatsapp Number <Text style={styles.req}>*</Text></Text>
                <TextInput style={styles.input} value={whatsapp} onChangeText={setWhatsapp} keyboardType="phone-pad" />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Contact Type <Text style={styles.req}>*</Text></Text>
                <TouchableOpacity
                  style={styles.selectBtn}
                  activeOpacity={0.75}
                  onPress={() =>
                    setDropdownConfig({
                      title: 'Select Contact Type',
                      options: CONTACT_TYPES.slice(1),
                      selected: contactType,
                      onSelect: setContactType,
                    })
                  }
                >
                  <Text style={[styles.selectText, contactType === 'Select Type' && { color: '#94A3B8' }]} numberOfLines={1}>
                    {contactType}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.row3}>
              <View style={styles.third}>
                <Text style={styles.label}>City <Text style={styles.req}>*</Text></Text>
                <TextInput style={styles.input} value={city} onChangeText={setCity} />
              </View>
              <View style={styles.third}>
                <Text style={styles.label}>State <Text style={styles.req}>*</Text></Text>
                <TextInput style={styles.input} value={stateName} onChangeText={setStateName} />
              </View>
              <View style={styles.third}>
                <Text style={styles.label}>Country <Text style={styles.req}>*</Text></Text>
                <TextInput style={styles.input} value={country} onChangeText={setCountry} />
              </View>
            </View>

            <Text style={styles.label}>Requirements <Text style={styles.req}>*</Text></Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={requirements}
              onChangeText={setRequirements}
              multiline
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.85}
            >
              <Text style={styles.submitText}>{submitting ? 'Submitting...' : 'Submit'}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>

      <Modal visible={!!dropdownConfig} transparent animationType="fade" onRequestClose={() => setDropdownConfig(null)}>
        <TouchableOpacity style={styles.ddOverlay} activeOpacity={1} onPress={() => setDropdownConfig(null)}>
          <View style={styles.ddCard}>
            <Text style={styles.ddTitle}>{dropdownConfig?.title}</Text>
            <FlatList
              ref={ddListRef}
              data={dropdownConfig?.options || []}
              keyExtractor={(item) => item}
              style={{ maxHeight: 320 }}
              showsVerticalScrollIndicator={true}
              persistentScrollbar={true}
              indicatorStyle="black"
              renderItem={({ item }) => {
                const active = dropdownConfig?.selected === item;
                return (
                  <TouchableOpacity
                    style={[styles.ddItem, active && styles.ddItemActive]}
                    onPress={() => {
                      dropdownConfig?.onSelect(item);
                      setDropdownConfig(null);
                    }}
                  >
                    <Text style={[styles.ddItemText, active && styles.ddItemTextActive]}>{item}</Text>
                    {active && <Ionicons name="checkmark" size={18} color={COLORS.primary} />}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'center', padding: 14 },
  sheet: { backgroundColor: '#FFFFFF', borderRadius: 16, maxHeight: '90%', overflow: 'hidden', ...SHADOWS.large },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  closeBtn: { padding: 4 },
  formBody: { padding: 16, paddingBottom: 24 },
  row2: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  row3: { flexDirection: 'row', gap: 8 },
  third: { flex: 1 },
  label: { fontSize: 12, fontWeight: '700', color: '#1E293B', marginBottom: 5, marginTop: 10 },
  req: { color: '#EF4444' },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: Platform.OS === 'ios' ? 10 : 7,
    fontSize: 13,
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
  },
  textArea: { height: 76, paddingTop: 8 },
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: Platform.OS === 'ios' ? 11 : 10,
    backgroundColor: '#FFFFFF',
  },
  selectText: { fontSize: 13, color: '#0F172A', flex: 1, marginRight: 6 },
  ddOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 24 },
  ddCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, ...SHADOWS.large },
  ddTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 10, paddingHorizontal: 6 },
  ddItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 11, paddingHorizontal: 10, borderRadius: 8 },
  ddItemActive: { backgroundColor: '#EFF6FF' },
  ddItemText: { fontSize: 14, color: '#334155' },
  ddItemTextActive: { color: COLORS.primary, fontWeight: '700' },
  submitBtn: {
    backgroundColor: '#0E9F9F',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 18,
  },
  submitText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
