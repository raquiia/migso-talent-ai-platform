import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Mic, Square, Loader2 } from 'lucide-react';

interface VoiceDictationButtonProps {
  onTextTranscribed: (text: string) => void;
  disabled?: boolean;
  size?: "default" | "sm" | "lg" | "icon";
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
}

export const VoiceDictationButton = ({ 
  onTextTranscribed, 
  disabled = false,
  size = "sm",
  variant = "outline"
}: VoiceDictationButtonProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 16000,
        }
      });
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        setIsRecording(false);
        setIsProcessing(true);

        try {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          
          // Convert to base64
          const reader = new FileReader();
          reader.onloadend = async () => {
            try {
              const base64Audio = (reader.result as string).split(',')[1];
              
              const { data, error } = await supabase.functions.invoke('voice-to-text', {
                body: { audio: base64Audio }
              });

              if (error) {
                throw new Error(error.message);
              }

              if (data?.text) {
                onTextTranscribed(data.text);
                toast({
                  title: "Transcription réussie",
                  description: `Texte ajouté: "${data.text.substring(0, 50)}${data.text.length > 50 ? '...' : ''}"`
                });
              } else {
                throw new Error('Aucun texte transcrit');
              }
            } catch (error: any) {
              console.error('Transcription error:', error);
              toast({
                title: "Erreur de transcription",
                description: error.message || "Impossible de transcrire l'audio",
                variant: "destructive"
              });
            } finally {
              setIsProcessing(false);
            }
          };
          
          reader.readAsDataURL(audioBlob);
        } catch (error: any) {
          console.error('Audio processing error:', error);
          toast({
            title: "Erreur audio",
            description: "Impossible de traiter l'enregistrement",
            variant: "destructive"
          });
          setIsProcessing(false);
        }

        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);

      toast({
        title: "Enregistrement démarré",
        description: "Parlez maintenant, puis cliquez sur arrêter"
      });

    } catch (error: any) {
      console.error('Microphone access error:', error);
      toast({
        title: "Accès microphone refusé",
        description: "Veuillez autoriser l'accès au microphone pour utiliser la dictée vocale",
        variant: "destructive"
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  };

  const handleClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const getButtonText = () => {
    if (isProcessing) return "Traitement en cours...";
    if (isRecording) return "Arrêter l'enregistrement";
    return "Dicter ma réponse";
  };

  const getButtonIcon = () => {
    if (isProcessing) return <Loader2 className="h-4 w-4 animate-spin" />;
    if (isRecording) return <Square className="h-4 w-4 text-destructive" />;
    return <Mic className="h-4 w-4" />;
  };

  return (
    <Button
      type="button"
      variant={isRecording ? "destructive" : variant}
      size={size}
      onClick={handleClick}
      disabled={disabled || isProcessing}
      className="flex items-center gap-2"
    >
      {getButtonIcon()}
      {getButtonText()}
    </Button>
  );
};