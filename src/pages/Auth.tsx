import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Mail, Lock, User, FileText } from 'lucide-react';

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    gdprConsent: false,
    dataProcessingConsent: false
  });

  const { signUp, signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSignUp && !formData.gdprConsent) {
      toast({
        title: "Consentement requis",
        description: "Vous devez accepter les conditions RGPD pour continuer.",
        variant: "destructive"
      });
      return;
    }

    if (isSignUp && formData.password !== formData.confirmPassword) {
      toast({
        title: "Erreur",
        description: "Les mots de passe ne correspondent pas.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await signUp(formData.email, formData.password, {
          full_name: formData.fullName,
          gdpr_accepted: formData.gdprConsent,
          data_processing_consent: formData.dataProcessingConsent
        });
        
        if (error) {
          toast({
            title: "Erreur d'inscription",
            description: error.message,
            variant: "destructive"
          });
        } else {
          toast({
            title: "Inscription réussie !",
            description: "Vérifiez votre email pour confirmer votre compte."
          });
          navigate('/personal-info');
        }
      } else {
        const { error } = await signIn(formData.email, formData.password);
        
        if (error) {
          // Enhanced error messages
          let errorTitle = "Erreur de connexion";
          let errorDescription = error.message;
          
          if (error.message.includes("Invalid login credentials")) {
            errorTitle = "Identifiants incorrects";
            errorDescription = "L'email ou le mot de passe est incorrect. Si vous avez oublié votre mot de passe, utilisez le lien ci-dessous.";
          } else if (error.message.includes("Email not confirmed")) {
            errorTitle = "Email non confirmé";
            errorDescription = "Veuillez vérifier votre boîte email et cliquer sur le lien de confirmation.";
          }
          
          toast({
            title: errorTitle,
            description: errorDescription,
            variant: "destructive",
            duration: 6000
          });
          
          console.log('[Auth] Login error (non-sensitive):', { 
            errorType: error.message.includes("Invalid") ? "invalid_credentials" : "other",
            timestamp: new Date().toISOString() 
          });
        } else {
          // Check if user is admin
          const { data: { user } } = await supabase.auth.getUser();
          
          if (user) {
            const { data: roleData } = await supabase
              .from('user_roles')
              .select('role')
              .eq('user_id', user.id)
              .single();
            
            if (roleData?.role === 'admin') {
              navigate('/admin');
            } else {
              navigate('/personal-info');
            }
          } else {
            navigate('/personal-info');
          }
        }
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur inattendue s'est produite.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="card-elevated">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-gradient-primary">
              {isSignUp ? 'Inscription' : 'Connexion'}
            </CardTitle>
            <CardDescription>
              {isSignUp 
                ? 'Créez votre compte pour commencer votre évaluation PMO'
                : 'Connectez-vous pour continuer votre évaluation'
              }
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-sm font-medium">
                    Nom complet
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="Votre nom complet"
                      value={formData.fullName}
                      onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                      className="pl-10"
                      required={isSignUp}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="votre@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Mot de passe
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    className="pl-10"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium">
                    Confirmer le mot de passe
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
              )}

              {isSignUp && (
                <div className="space-y-4 p-4 bg-muted rounded-lg">
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="gdprConsent"
                      checked={formData.gdprConsent}
                      onCheckedChange={(checked) => 
                        setFormData(prev => ({ ...prev, gdprConsent: !!checked }))
                      }
                      required
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label
                        htmlFor="gdprConsent"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Consentement RGPD *
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        J'accepte le traitement de mes données personnelles conformément au RGPD.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="dataProcessingConsent"
                      checked={formData.dataProcessingConsent}
                      onCheckedChange={(checked) => 
                        setFormData(prev => ({ ...prev, dataProcessingConsent: !!checked }))
                      }
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label
                        htmlFor="dataProcessingConsent"
                        className="text-sm font-medium leading-none"
                      >
                        Traitement des données
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        J'accepte que mes données soient utilisées pour l'évaluation PMO.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    <span>Vos données sont protégées et conformes au RGPD</span>
                  </div>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full btn-hero"
                disabled={loading}
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSignUp ? 'Créer mon compte' : 'Se connecter'}
              </Button>
            </form>

            {!isSignUp && (
              <div className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/forgot-password")}
                  className="w-full"
                >
                  Mot de passe oublié ?
                </Button>
              </div>
            )}

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-sm text-primary hover:underline"
              >
                {isSignUp 
                  ? 'Déjà un compte ? Se connecter'
                  : 'Pas de compte ? S\'inscrire'
                }
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Auth;