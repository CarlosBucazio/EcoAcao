import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';
import { QuizQuestion } from '../../types/navigation';
import { ModalSheet } from '../shared/ModalSheet';

type QuizModalProps = {
  visible: boolean;
  questions: QuizQuestion[];
  currentIndex: number;
  score: number;
  finished: boolean;
  rewardMessage: string | null;
  colors: AppColors;
  onAnswer: (optionIndex: number) => void;
  onClose: () => void;
};

export function QuizModal({ visible, questions, currentIndex, score, finished, rewardMessage, colors, onAnswer, onClose }: QuizModalProps) {
  const currentQuestion = questions[currentIndex];
  return (
    <ModalSheet visible={visible} colors={colors} onClose={onClose}>
      {finished ? (
        <>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>RESULTADO</Text>
          <Text style={[styles.title, { color: colors.text }]}>Você acertou {score} de {questions.length} perguntas.</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>{rewardMessage ?? (score > 0 ? 'Registrando sua recompensa...' : 'Tente novamente para ganhar pontos.')}</Text>
          <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={onClose}>
            <Text style={styles.buttonText}>Concluir</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>PERGUNTA {currentIndex + 1} DE {questions.length}</Text>
          <Text style={[styles.title, { color: colors.text }]}>{currentQuestion.question}</Text>
          {currentQuestion.options.map((option, optionIndex) => (
            <TouchableOpacity key={option} style={[styles.option, { borderColor: colors.border }]} onPress={() => onAnswer(optionIndex)}>
              <Text style={[styles.optionText, { color: colors.text }]}>{option}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.cancel, { color: colors.muted }]}>Sair do quiz</Text>
          </TouchableOpacity>
        </>
      )}
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 21, lineHeight: 27, fontWeight: '800', marginTop: 9 },
  subtitle: { fontSize: 13, lineHeight: 19, marginTop: 10 },
  option: { borderWidth: 1, borderRadius: 12, padding: 14, marginTop: 12 },
  optionText: { fontSize: 13, fontWeight: '700' },
  button: { borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 22 },
  buttonText: { color: '#FFF', fontWeight: '800' },
  cancel: { fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 18 },
  eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },
});
