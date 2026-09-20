import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export type QuizQuestion = { question: string; options: string[]; answer: number };

type QuizModalProps = {
  visible: boolean;
  questions: QuizQuestion[];
  currentIndex: number;
  score: number;
  finished: boolean;
  onAnswer: (optionIndex: number) => void;
  onClose: () => void;
};

export function QuizModal({ visible, questions, currentIndex, score, finished, onAnswer, onClose }: QuizModalProps) {
  const currentQuestion = questions[currentIndex];
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          {finished ? (
            <>
              <Text style={styles.eyebrow}>RESULTADO</Text>
              <Text style={styles.title}>Você acertou {score} de {questions.length} perguntas.</Text>
              <Text style={styles.subtitle}>{score > 0 ? 'Você ganhou +10 pontos no seu perfil.' : 'Tente novamente para ganhar pontos.'}</Text>
              <TouchableOpacity style={styles.button} onPress={onClose}><Text style={styles.buttonText}>Concluir</Text></TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.eyebrow}>PERGUNTA {currentIndex + 1} DE {questions.length}</Text>
              <Text style={styles.title}>{currentQuestion.question}</Text>
              {currentQuestion.options.map((option, optionIndex) => (
                <TouchableOpacity key={option} style={styles.option} onPress={() => onAnswer(optionIndex)}>
                  <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity onPress={onClose}><Text style={styles.cancel}>Sair do quiz</Text></TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(16, 42, 29, 0.45)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#FFF', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 22 },
  title: { color: '#173A2A', fontSize: 21, lineHeight: 27, fontWeight: '800', marginTop: 9 },
  subtitle: { color: '#6F7D72', fontSize: 13, lineHeight: 19, marginTop: 10 },
  option: { borderWidth: 1, borderColor: '#D8E0D7', borderRadius: 12, padding: 14, marginTop: 12 },
  optionText: { color: '#405047', fontSize: 13, fontWeight: '700' },
  button: { backgroundColor: '#1B653E', borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 22 },
  buttonText: { color: '#FFF', fontWeight: '800' },
  cancel: { color: '#6F7D72', fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 18 },
  eyebrow: { color: '#63816C', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
});
