import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { colors } from '../constants/theme';
import PaywallScreen from '../screens/PaywallScreen';

// Wrapper to use PaywallScreen as a modal overlay
export default function PaywallModal({ visible, onClose, onSubscribed, navigation }) {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <PaywallScreen
        navigation={{
          goBack: onClose,
          navigate: navigation?.navigate || (() => {}),
        }}
        route={{
          params: {
            onSubscribed: () => {
              onSubscribed?.();
              onClose?.();
            },
          },
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
});
