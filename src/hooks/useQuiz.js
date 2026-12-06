import { useContext } from "react";
import { QuizContext } from "../context/contexts";

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error("useQuiz must be used inside QuizProvider");
  }
  return context;
}
