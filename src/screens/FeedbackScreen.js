import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Platform, Image, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SHADOWS } from '../constants/theme';
import Toast from '../components/Toast';
import { submitFeedback } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function FeedbackScreen() {
  const navigation = useNavigation();
  const { user, userToken } = useAuth();
  const { t } = useLanguage();
  const [feedback, setFeedback] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [sending, setSending] = useState(false);
  const [toastMsg, setToastMsg] = useState('Feedback sent successfully!');
  const [toastType, setToastType] = useState('success');
  const [showToast, setShowToast] = useState(false);

  const handleSend = async () => {
    if (!feedback.trim() || sending) return;
    setSending(true);
    try {
      await submitFeedback({
        feedback_desc: feedback.trim(),
        user_token: userToken || user?.user_token || user?.token || '',
        feedback_image: imageUri,
      });
      setToastMsg('Thank you for your feedback!');
      setToastType('success');
      setShowToast(true);
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error) {
      console.log('[Feedback error]:', error?.response?.data || error?.message || error);
      const errMsg = error?.response?.data?.message || error?.message || 'Failed to send feedback.';
      setToastMsg(errMsg);
      setToastType('error');
      setShowToast(true);
    } finally {
      setSending(false);
    }
  };

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.5,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      setImageUri(result.assets[0].uri);
    }
  };

  const isSendDisabled = !feedback.trim() || sending;

  return (
    <SafeAreaView style={styles.safeArea}>
      {showToast && (
        <Toast 
          message={toastMsg} 
          type={toastType} 
          onHide={() => setShowToast(false)} 
        />
      )}
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={COLORS.white} />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>{t('sendFeedback')}</Text>
        
        <TouchableOpacity 
          style={[styles.sendBtn, isSendDisabled ? styles.sendBtnDisabled : styles.sendBtnActive]} 
          onPress={handleSend}
          disabled={isSendDisabled}
        >
          {sending ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Text style={[styles.sendBtnText, isSendDisabled ? styles.sendBtnTextDisabled : styles.sendBtnTextActive]}>Send</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        <Text style={styles.infoText}>
          For other issues like inquiries or machine requests, you can get help or contact support from the <Text style={styles.linkText} onPress={() => navigation.navigate('Contact')}>Help Centre</Text>.
        </Text>

        <TextInput
          style={styles.textInput}
          placeholder="Describe the technical issue"
          placeholderTextColor={COLORS.darkGray}
          multiline
          textAlignVertical="top"
          value={feedback}
          onChangeText={setFeedback}
        />

        <Text style={styles.sectionTitle}>Screenshots or recordings (optional)</Text>
        
        <View style={styles.mediaContainer}>
          {imageUri ? (
            <View style={{ position: 'relative' }}>
              <Image source={{ uri: imageUri }} style={{ width: 90, height: 90, borderRadius: 12 }} />
              <TouchableOpacity
                onPress={() => setImageUri(null)}
                style={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  backgroundColor: '#EF4444',
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Ionicons name="close" size={14} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.addMediaBtn} onPress={pickImage}>
              <Ionicons name="image-outline" size={32} color={COLORS.secondary} />
              <View style={styles.addIconBadge}>
                <Ionicons name="add" size={12} color={COLORS.white} />
              </View>
            </TouchableOpacity>
          )}
        </View>
        
        <Text style={styles.helperText}>
          Tap screenshot to edit or remove sensitive info.
        </Text>

        <Text style={styles.footerText}>
          By sending, you allow Sneha Graphics to review related technical info to help address your feedback. <Text style={styles.linkText}>Learn more</Text>
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.secondary,
    paddingTop: Platform.OS === 'android' ? 40 : 12,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.light,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  sendBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendBtnDisabled: {
    backgroundColor: '#E5E7EB',
  },
  sendBtnActive: {
    backgroundColor: COLORS.primary,
  },
  sendBtnText: {
    fontWeight: 'bold',
    fontSize: 15,
  },
  sendBtnTextDisabled: {
    color: '#9CA3AF',
  },
  sendBtnTextActive: {
    color: COLORS.white,
  },
  content: {
    padding: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 20,
  },
  linkText: {
    color: '#059669', // WhatsApp-style green
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    height: 150,
    fontSize: 16,
    color: COLORS.secondary,
    marginBottom: 24,
    ...SHADOWS.light,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4B5563',
    marginBottom: 12,
  },
  mediaContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.light,
    flexDirection: 'row',
  },
  addMediaBtn: {
    width: 80,
    height: 80,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addIconBadge: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F3F4F6',
  },
  helperText: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 40,
  },
  footerText: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20,
  }
});
