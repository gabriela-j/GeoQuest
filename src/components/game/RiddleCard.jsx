import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  HelpCircle,
  Send,
  Volume2,
  VolumeX,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function RiddleCard({
  riddle,
  hint,
  locationDescription,
  onSubmitAnswer,
  onUseHint,
  points,
  bonusPoints,
  bonusTimeSeconds,
  isLoading,
}) {
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(bonusTimeSeconds || 0);
  const [canGetBonus, setCanGetBonus] = useState(!!bonusTimeSeconds);
  const inputRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    startTimeRef.current = Date.now();
    setTimeLeft(bonusTimeSeconds || 0);
    setCanGetBonus(!!bonusTimeSeconds);
    setAnswer("");
    setShowHint(false);
    setFeedback(null);
  }, [riddle, bonusTimeSeconds]);

  useEffect(() => {
    if (!bonusTimeSeconds || !canGetBonus) return;

    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const remaining = bonusTimeSeconds - elapsed;

      if (remaining <= 0) {
        setCanGetBonus(false);
        setTimeLeft(0);
        clearInterval(timer);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [bonusTimeSeconds, canGetBonus]);

  const speak = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!answer.trim() || isLoading) return;

    const timeToAnswer = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const result = await onSubmitAnswer(
      answer.trim(),
      timeToAnswer,
      canGetBonus,
    );

    setFeedback(result);
    if (!result.correct) {
      setAnswer("");
      inputRef.current?.focus();
    }
  };

  const handleHint = () => {
    setShowHint(true);
    onUseHint?.();
  };

  const fullText = locationDescription
    ? `${locationDescription}. The riddle is: ${riddle}`
    : riddle;

  return (
    <Card className="border-0 shadow-xl bg-white dark:bg-slate-900">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">
            Solve the Riddle
          </CardTitle>
          <div className="flex items-center gap-2">
            {bonusTimeSeconds > 0 && (
              <div
                className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                  canGetBonus
                    ? "bg-amber-100 text-amber-700"
                    : "bg-slate-100 text-slate-500"
                }`}
                role="timer"
                aria-live="polite"
                aria-label={
                  canGetBonus
                    ? `Bonus time remaining: ${timeLeft} seconds`
                    : "Bonus time expired"
                }
              >
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>{canGetBonus ? `${timeLeft}s` : "No bonus"}</span>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={isSpeaking ? stopSpeaking : () => speak(fullText)}
              aria-label={isSpeaking ? "Stop reading" : "Read riddle aloud"}
              className="h-10 w-10"
            >
              {isSpeaking ? (
                <VolumeX className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
        <div className="flex gap-2 text-sm">
          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
            {points} pts
          </span>
          {bonusPoints > 0 && canGetBonus && (
            <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full">
              +{bonusPoints} bonus
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {locationDescription && (
          <p className="text-sm text-slate-500 dark:text-slate-400 italic">
            {locationDescription}
          </p>
        )}

        <div
          className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl"
          role="region"
          aria-label="Riddle"
        >
          <p className="text-lg text-slate-800 dark:text-slate-200 leading-relaxed">
            {riddle}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`p-4 rounded-xl flex items-center gap-3 ${
                feedback.correct
                  ? "bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300"
                  : "bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300"
              }`}
              role="alert"
              aria-live="assertive"
            >
              {feedback.correct ? (
                <>
                  <CheckCircle
                    className="h-6 w-6 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">
                      Correct! +{feedback.pointsEarned} points
                    </p>
                    {feedback.bonusEarned && (
                      <p className="text-sm">
                        Including {bonusPoints} bonus points!
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <XCircle
                    className="h-6 w-6 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <p className="font-medium">Not quite right. Try again!</p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {showHint && hint && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg"
            role="note"
            aria-label="Hint"
          >
            <p className="text-amber-800 dark:text-amber-300 text-sm">
              <strong>Hint:</strong> {hint}
            </p>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <Input
              ref={inputRef}
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer..."
              disabled={isLoading || feedback?.correct}
              className="pr-12 h-14 text-lg rounded-xl border-2 focus:border-indigo-500"
              aria-label="Your answer"
              autoComplete="off"
            />
          </div>

          <div className="flex gap-3">
            {hint && !showHint && (
              <Button
                type="button"
                variant="outline"
                onClick={handleHint}
                className="flex-1 h-12 text-base rounded-xl"
                aria-label="Show hint"
              >
                <HelpCircle className="h-5 w-5 mr-2" aria-hidden="true" />
                Need a Hint?
              </Button>
            )}
            <Button
              type="submit"
              disabled={!answer.trim() || isLoading || feedback?.correct}
              className="flex-1 h-12 text-base bg-indigo-600 hover:bg-indigo-700 rounded-xl"
            >
              {isLoading ? (
                <span className="animate-pulse">Checking...</span>
              ) : (
                <>
                  <Send className="h-5 w-5 mr-2" aria-hidden="true" />
                  Submit Answer
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
