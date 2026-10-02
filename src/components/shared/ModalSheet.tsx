import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

export const MODAL_BACKDROP_COLOR = 'rgba(16, 42, 29, 0.45)';

type ModalSheetProps = {
  visible: boolean;
  colors: AppColors;
  onClose: () => void;
  children: React.ReactNode;
};

// Bottom sheet shell shared by modals that slide up from the bottom of the screen.
export function ModalSheet({ visible, colors, onClose, children }: ModalSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>{children}</View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: MODAL_BACKDROP_COLOR, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 22 },
});
