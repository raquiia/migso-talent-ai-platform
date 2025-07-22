import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { CVAnalysisModal } from '@/components/CVAnalysisModal';
import { Loader2, Upload, MapPin, User, Building, Phone, Calendar, X, RefreshCw, Trash2, Sparkles, CheckCircle2, Target } from 'lucide-react';
import { VoiceDictationButton } from '@/components/VoiceDictationButton';

const PersonalInfo = () => {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showDebugInfo, setShowDebugInfo] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [analysisDetails, setAnalysisDetails] = useState<any>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [currentAnalysisFile, setCurrentAnalysisFile] = useState<File | null>(null);
  const [analysisStep, setAnalysisStep] = useState<'upload' | 'extract' | 'analyze' | 'complete'>('upload');
  const [recentlyFilledFields, setRecentlyFilledFields] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    currentCompany: '',
    lastPosition: '',
    yearsOfExperience: '',
    currentLocation: 'Paris, France',
    linkedinProfile: '',
    cvFileName: '',
    cvFilePath: '',
    motivationMigso: '',
    keyCriteria: ''
  });

  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Redirect if not authenticated
  useEffect(() => {
    if (sessionData.personalInfo) {
      setFormData(sessionData.personalInfo);
    }
  }, [sessionData.personalInfo]);


  const extractAndAnalyzeCV = async (file: File) => {
    try {
      console.log(`Starting CV analysis for: ${file.name} (${file.type})`);
      setAnalysisStep('extract');
      
      // Step 1: Extract text from CV
      const extractFormData = new FormData();
      extractFormData.append('file', file);

      const extractResponse = await supabase.functions.invoke('extract-cv-text', {
        body: extractFormData,
      });

      console.log('Extract response:', extractResponse);

      if (extractResponse.error) {
        console.error('Extract error:', extractResponse.error);
        throw new Error(`Erreur d'extraction: ${extractResponse.error.message}`);
      }

      if (!extractResponse.data || !extractResponse.data.success) {
        throw new Error('L\'extraction du CV a échoué');
      }

      const { text, wordCount, originalLength } = extractResponse.data;
      console.log(`Extracted text length: ${text?.length || 0}`);
      
      // Store extracted text for debugging
      setExtractedText(text || '');
      
      if (!text || text.trim().length < 20) {
        setShowDebugInfo(true);
        throw new Error('Impossible d\'extraire suffisamment de texte du CV. Cliquez sur "Voir les détails" pour diagnostiquer.');
      }

      setAnalysisStep('analyze');

      // Step 2: Analyze CV with AI
      const analyzeResponse = await supabase.functions.invoke('analyze-cv', {
        body: { text },
      });

      console.log('Analyze response:', analyzeResponse);

      if (analyzeResponse.error) {
        console.error('Analyze error:', analyzeResponse.error);
        throw new Error(`Erreur d'analyse: ${analyzeResponse.error.message}`);
      }

      if (!analyzeResponse.data || !analyzeResponse.data.success) {
        throw new Error('L\'analyse du CV a échoué');
      }

      const { data: cvData } = analyzeResponse.data;
      console.log('CV analysis result:', cvData);
      
      setAnalysisStep('complete');
      
      // Store CV analysis in session and debug info
      updateSessionData('cvAnalysis', cvData);
      setAnalysisDetails(cvData);
      setShowDebugInfo(true);
      
      // Pre-fill form with extracted data (respect anonymous mode)
      const isAnonymous = sessionData.anonymousMode;
      const newFormData = {
        ...formData,
        // Only pre-fill identity fields if not in anonymous mode
        firstName: isAnonymous ? formData.firstName : (cvData.firstName || formData.firstName),
        lastName: isAnonymous ? formData.lastName : (cvData.lastName || formData.lastName),
        // Always pre-fill email and phone
        email: cvData.email || formData.email,
        phone: cvData.phone || formData.phone,
        currentCompany: cvData.currentCompany || formData.currentCompany,
        lastPosition: cvData.lastPosition || formData.lastPosition,
        yearsOfExperience: cvData.yearsOfExperience?.toString() || formData.yearsOfExperience,
        currentLocation: cvData.currentLocation || formData.currentLocation,
        linkedinProfile: cvData.linkedinProfile || formData.linkedinProfile,
        cvFileName: file.name,
        cvFilePath: `temp_${Date.now()}_${file.name}`
      };

      setFormData(newFormData);

      // Track which fields were filled
      const filledFields = Object.keys(cvData).filter(key => 
        cvData[key] && cvData[key] !== '' && newFormData[key as keyof typeof newFormData] !== formData[key as keyof typeof formData]
      );
      setRecentlyFilledFields(filledFields);

      // Clear the highlight after 3 seconds
      setTimeout(() => {
        setRecentlyFilledFields([]);
      }, 3000);

      return cvData;

    } catch (error: any) {
      console.error('CV analysis error:', error);
      throw error;
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Format non supporté",
        description: "Veuillez uploader un fichier PDF ou Word (.doc, .docx)",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Fichier trop volumineux",
        description: "Le fichier ne doit pas dépasser 5MB",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    setCurrentAnalysisFile(file);

    try {
      // Generate unique file path for storage
      const fileExtension = file.name.split('.').pop();
      const uniqueFileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExtension}`;
      const filePath = `candidates/${uniqueFileName}`;

      // Upload file to Supabase storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('candidate-cvs')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        toast({
          title: "Erreur d'upload",
          description: "Impossible de sauvegarder le CV. Réessayez.",
          variant: "destructive"
        });
        return;
      }

      // Update form data with the storage path
      setFormData(prev => ({
        ...prev,
        cvFileName: file.name,
        cvFilePath: filePath
      }));

      // Show analysis modal and start analysis
      setShowAnalysisModal(true);
      setAnalysisStep('upload');
      
      // Start analysis after a short delay for better UX
      setTimeout(async () => {
        try {
          const cvData = await extractAndAnalyzeCV(file);
          handleAnalysisComplete(cvData);
        } catch (error: any) {
          handleAnalysisError(error.message);
        }
      }, 1000);

    } catch (error) {
      console.error('File upload error:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors du téléchargement",
        variant: "destructive"
      });
      setCurrentAnalysisFile(null);
    } finally {
      setUploading(false);
    }
  };

  const handleAnalysisComplete = (data: any) => {
    // Small delay to show the completion state
    setTimeout(() => {
      setShowAnalysisModal(false);
      setCurrentAnalysisFile(null);
      setAnalysisStep('upload');
      
      toast({
        title: "CV analysé avec succès",
        description: "Les informations détectées pré-rempliront automatiquement les prochaines étapes.",
        action: (
          <Button variant="outline" size="sm" onClick={() => setShowDebugInfo(true)}>
            <Sparkles className="h-4 w-4 mr-1" />
            Voir les détails
          </Button>
        )
      });
    }, 2000);
  };

  const handleAnalysisError = (error: string) => {
    setTimeout(() => {
      setShowAnalysisModal(false);
      setCurrentAnalysisFile(null);
      setAnalysisStep('upload');
      
      // Still store the file even if analysis fails
      if (currentAnalysisFile) {
        setFormData(prev => ({
          ...prev,
          cvFileName: currentAnalysisFile.name,
          cvFilePath: `temp_${Date.now()}_${currentAnalysisFile.name}`
        }));
      }
      
      toast({
        title: "Erreur d'analyse",
        description: error,
        variant: "destructive"
      });
    }, 3000);
  };

  const clearCV = () => {
    setFormData(prev => ({
      ...prev,
      cvFileName: '',
      cvFilePath: ''
    }));
    setExtractedText('');
    setAnalysisDetails(null);
    setShowDebugInfo(false);
    
    // Reset file input
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (input) {
      input.value = '';
    }
    
    toast({
      title: "CV supprimé",
      description: "Vous pouvez maintenant uploader un nouveau CV."
    });
  };

  const clearAllData = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      currentCompany: '',
      lastPosition: '',
      yearsOfExperience: '',
      currentLocation: 'Paris, France',
      linkedinProfile: '',
      cvFileName: '',
      cvFilePath: '',
      motivationMigso: '',
      keyCriteria: ''
    });
    setExtractedText('');
    setAnalysisDetails(null);
    setShowDebugInfo(false);
    updateSessionData('personalInfo', null);
    updateSessionData('cvAnalysis', null);
    
    // Reset file input
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (input) {
      input.value = '';
    }
    
    toast({
      title: "Données effacées",
      description: "Toutes les informations ont été supprimées. Vous pouvez recommencer."
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation based on anonymous mode
    const isAnonymous = sessionData.anonymousMode;
    
    // CV is now mandatory
    if (!formData.cvFileName) {
      toast({
        title: "CV obligatoire",
        description: "Veuillez télécharger votre CV pour continuer. Il permet de pré-remplir automatiquement les étapes suivantes.",
        variant: "destructive"
      });
      return;
    }
    
    if (isAnonymous) {
      // In anonymous mode: only email is required
      if (!formData.email) {
        toast({
          title: "Champ obligatoire",
          description: "Veuillez remplir votre email.",
          variant: "destructive"
        });
        return;
      }
    } else {
      // In normal mode: firstName, lastName and email are required
      if (!formData.firstName || !formData.lastName || !formData.email) {
        toast({
          title: "Champs obligatoires",
          description: "Veuillez remplir tous les champs obligatoires (nom, prénom, email).",
          variant: "destructive"
        });
        return;
      }
    }

    updateSessionData('personalInfo', formData);
    
    toast({
      title: "Informations sauvegardées",
      description: "Vos informations personnelles ont été enregistrées avec succès."
    });
    
    navigate('/qualifications-info');
  };

  // Auto-save to session every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (formData.firstName || formData.lastName || formData.phone) {
        updateSessionData('personalInfo', formData);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [formData, updateSessionData]);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gradient-primary mb-2">
                  Informations Personnelles
                </h1>
                <p className="text-muted-foreground">
                  Étape 1/6 - Renseignez vos informations de base
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearAllData}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Tout effacer
              </Button>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full w-1/6 transition-all duration-300"></div>
            </div>
          </div>

          {/* Mode candidature simplifiée */}
          <Card className="card-elevated mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="anonymous-mode" className="text-base font-medium">
                      Mode de candidature anonyme
                    </Label>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-5 w-5">
                            <span className="text-muted-foreground">?</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p>Ce mode vous permet de postuler anonymement, sans fournir vos données personnelles comme le nom, prénom et l'adresse, conformément à la loi</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {sessionData.anonymousMode ? 'Activé - Les champs identité sont masqués' : 'Désactivé - Tous les champs sont visibles'}
                  </p>
                </div>
                <Switch
                  id="anonymous-mode"
                  checked={sessionData.anonymousMode || false}
                  onCheckedChange={(checked) => updateSessionData('anonymousMode', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* CV Upload Section - Now at the top */}
          <Card className="card-elevated mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                CV (Obligatoire)
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-2">
                Téléchargez votre CV pour pré-remplir automatiquement plusieurs champs des étapes suivantes. 
                L'analyse IA permet d'extraire vos informations et d'évaluer votre compatibilité avec nos postes PMO.
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                 {!formData.cvFileName ? (
                   <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                     <div className="space-y-3">
                       <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                       <div>
                         <p className="text-sm font-medium">Glissez votre CV ici ou cliquez pour parcourir</p>
                         <p className="text-xs text-muted-foreground">PDF, DOC ou DOCX - Maximum 5MB</p>
                       </div>
                       <label className="cursor-pointer inline-block">
                         <Input
                           type="file"
                           onChange={handleFileUpload}
                           accept=".pdf,.doc,.docx"
                           disabled={uploading}
                           className="sr-only"
                           required
                         />
                         <Button 
                           type="button" 
                           disabled={uploading} 
                           variant="outline"
                           className="pointer-events-none"
                         >
                           {uploading ? (
                             <>
                               <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                               Téléchargement...
                             </>
                           ) : (
                             <>
                               <Upload className="h-4 w-4 mr-2" />
                               Sélectionner un fichier
                             </>
                           )}
                         </Button>
                       </label>
                     </div>
                   </div>
                 ) : (
                   <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                     <div className="flex items-center justify-between">
                       <div className="flex items-center gap-3">
                         <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
                           <CheckCircle2 className="h-4 w-4 text-green-600" />
                         </div>
                         <div>
                           <p className="font-medium text-green-800">{formData.cvFileName}</p>
                           <p className="text-xs text-green-600 flex items-center gap-1">
                             <Sparkles className="h-3 w-3" />
                             CV analysé avec succès - Données pré-remplies
                           </p>
                         </div>
                       </div>
                       <div className="flex items-center gap-2">
                         <Button
                           type="button"
                           variant="outline"
                           size="sm"
                           onClick={() => setShowDebugInfo(true)}
                           className="text-green-700 border-green-300 hover:bg-green-100"
                         >
                           <Sparkles className="h-3 w-3 mr-1" />
                           Détails
                         </Button>
                         <Button
                           type="button"
                           variant="ghost"
                           size="sm"
                           onClick={clearCV}
                           className="text-muted-foreground hover:text-destructive"
                         >
                           <X className="h-4 w-4" />
                         </Button>
                       </div>
                     </div>
                   </div>
                )}

              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informations de base
              </CardTitle>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {!sessionData.anonymousMode && (
                    <>
                   <motion.div 
                     className="space-y-2"
                     animate={recentlyFilledFields.includes('firstName') ? { 
                       backgroundColor: ['hsl(var(--background))', 'hsl(142, 71%, 95%)', 'hsl(var(--background))'] 
                     } : {}}
                     transition={{ duration: 2 }}
                   >
                     <Label htmlFor="firstName" className="flex items-center gap-2">
                       Prénom *
                       {recentlyFilledFields.includes('firstName') && (
                         <Sparkles className="h-3 w-3 text-green-500 animate-pulse" />
                       )}
                     </Label>
                     <Input
                       id="firstName"
                       value={formData.firstName}
                       onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                       placeholder="Votre prénom"
                       required
                       className={recentlyFilledFields.includes('firstName') ? 'ring-2 ring-green-200' : ''}
                     />
                   </motion.div>

                      <div className="space-y-2">
                        <Label htmlFor="lastName">Nom *</Label>
                        <Input
                          id="lastName"
                          value={formData.lastName}
                          onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                          placeholder="Votre nom"
                          required
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="votre@email.com"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Téléphone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="+33 6 12 34 56 78"
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="currentCompany">Entreprise actuelle</Label>
                    <div className="relative">
                      <Building className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="currentCompany"
                        value={formData.currentCompany}
                        onChange={(e) => setFormData(prev => ({ ...prev, currentCompany: e.target.value }))}
                        placeholder="Nom de votre entreprise"
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lastPosition">Dernier poste occupé</Label>
                    <Input
                      id="lastPosition"
                      value={formData.lastPosition}
                      onChange={(e) => setFormData(prev => ({ ...prev, lastPosition: e.target.value }))}
                      placeholder="Chef de projet, PMO..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="yearsOfExperience">Années d'expérience</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="yearsOfExperience"
                        type="number"
                        min="0"
                        max="50"
                        value={formData.yearsOfExperience}
                        onChange={(e) => setFormData(prev => ({ ...prev, yearsOfExperience: e.target.value }))}
                        placeholder="5"
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="currentLocation">Localisation actuelle</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="currentLocation"
                        value={formData.currentLocation}
                        onChange={(e) => setFormData(prev => ({ ...prev, currentLocation: e.target.value }))}
                        placeholder="Paris, France"
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="linkedinProfile">Profil LinkedIn (optionnel)</Label>
                  <Input
                    id="linkedinProfile"
                    type="text"
                    value={formData.linkedinProfile}
                    onChange={(e) => setFormData(prev => ({ ...prev, linkedinProfile: e.target.value }))}
                    onBlur={(e) => {
                      let value = e.target.value.trim();
                      if (value && !value.startsWith('http://') && !value.startsWith('https://')) {
                        value = 'https://' + value;
                        setFormData(prev => ({ ...prev, linkedinProfile: value }));
                      }
                    }}
                    placeholder="linkedin.com/in/votre-profil ou https://linkedin.com/in/votre-profil"
                  />
                </div>

                {/* Section Motivation */}
                <div className="space-y-4 p-4 bg-muted/30 rounded-lg border">
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Motivation & Objectifs
                  </h3>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="motivationMigso">Pourquoi souhaitez-vous rejoindre MIGSO ?</Label>
                      <VoiceDictationButton
                        onTextTranscribed={(text) => setFormData(prev => ({ 
                          ...prev, 
                          motivationMigso: prev.motivationMigso ? prev.motivationMigso + ' ' + text : text 
                        }))}
                        size="sm"
                        variant="outline"
                      />
                    </div>
                    <Textarea
                      id="motivationMigso"
                      value={formData.motivationMigso}
                      onChange={(e) => setFormData(prev => ({ ...prev, motivationMigso: e.target.value }))}
                      placeholder="Expliquez ce qui vous motive à rejoindre MIGSO (missions, valeurs, opportunités...)."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="keyCriteria">Quels sont vos critères déterminants pour votre prochaine mission ?</Label>
                      <VoiceDictationButton
                        onTextTranscribed={(text) => setFormData(prev => ({ 
                          ...prev, 
                          keyCriteria: prev.keyCriteria ? prev.keyCriteria + ' ' + text : text 
                        }))}
                        size="sm"
                        variant="outline"
                      />
                    </div>
                    <Textarea
                      id="keyCriteria"
                      value={formData.keyCriteria}
                      onChange={(e) => setFormData(prev => ({ ...prev, keyCriteria: e.target.value }))}
                      placeholder="Décrivez les éléments importants pour vous : type de missions, environnement, équipe, évolution..."
                      rows={3}
                    />
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => navigate('/')}
                  >
                    Retour
                  </Button>
                  
                  <Button 
                    type="submit" 
                    className="btn-hero"
                    disabled={loading}
                  >
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Continuer
                  </Button>
                 </div>
               </form>
             </CardContent>
           </Card>

            {/* Enhanced Debug Information Panel */}
            {showDebugInfo && (
              <Card className="mt-6 card-elevated">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    🔍 Diagnostic d'extraction CV
                    <div className="ml-auto text-xs text-muted-foreground">
                      {extractedText.length > 100 ? '✅ Extraction réussie' : '⚠️ Extraction limitée'}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-3 bg-muted rounded-lg">
                    <div className="text-center">
                      <div className="text-lg font-bold text-primary">{extractedText.length}</div>
                      <div className="text-xs text-muted-foreground">Caractères extraits</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-primary">
                        {extractedText.split(/\s+/).filter(w => w.length > 2).length}
                      </div>
                      <div className="text-xs text-muted-foreground">Mots détectés</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-primary">
                        {(() => {
                          const words = extractedText.split(/\s+/).filter(w => w.length > 2);
                          const readableWords = words.filter(w => /^[a-zA-ZÀ-ÿ]+$/.test(w));
                          return words.length > 0 ? Math.round((readableWords.length / words.length) * 100) : 0;
                        })()}%
                      </div>
                      <div className="text-xs text-muted-foreground">Qualité du texte</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-primary">
                        {analysisDetails ? Object.values(analysisDetails).filter(v => 
                          v !== null && v !== '' && (Array.isArray(v) ? v.length > 0 : true)
                        ).length : 0}
                      </div>
                      <div className="text-xs text-muted-foreground">Champs remplis</div>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-xs font-medium">Texte extrait ({extractedText.length} caractères)</Label>
                    <Textarea 
                      value={extractedText} 
                      readOnly 
                      className="h-40 text-xs mt-1 font-mono"
                      placeholder="Aucun texte extrait..."
                    />
                    {extractedText.length < 50 && (
                      <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs">
                        ⚠️ Texte extrait très court. Le CV pourrait être une image scannée ou corrompu.
                      </div>
                    )}
                  </div>
                  
                  {analysisDetails && (
                    <div>
                      <Label className="text-xs font-medium">Résultat de l'analyse IA</Label>
                      <Textarea 
                        value={JSON.stringify(analysisDetails, null, 2)} 
                        readOnly 
                        className="h-40 text-xs mt-1 font-mono"
                      />
                    </div>
                  )}
                  
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowDebugInfo(false)}
                    >
                      Masquer les détails
                    </Button>
                    
                    {formData.cvFileName && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const input = document.querySelector('input[type="file"]') as HTMLInputElement;
                          if (input?.files?.[0]) {
                            setUploading(true);
                            extractAndAnalyzeCV(input.files[0]).finally(() => setUploading(false));
                          }
                        }}
                        disabled={uploading}
                      >
                        {uploading ? 'Analyse...' : 'Réessayer l\'analyse'}
                      </Button>
                    )}
                    
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(extractedText);
                        toast({ title: "Texte copié", description: "Le texte extrait a été copié dans le presse-papier" });
                      }}
                    >
                      Copier le texte
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

      {/* Debug Toggle Button */}
      {(extractedText || analysisDetails) && !showDebugInfo && (
        <div className="mt-4 text-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowDebugInfo(true)}
          >
            Voir les détails de l'extraction
          </Button>
        </div>
      )}
    </motion.div>
  </div>

  {/* CV Analysis Modal */}
  <CVAnalysisModal
    isOpen={showAnalysisModal}
    onClose={() => setShowAnalysisModal(false)}
    fileName={currentAnalysisFile?.name || ''}
    onComplete={handleAnalysisComplete}
    onError={handleAnalysisError}
    analysisStep={analysisStep}
    isAnalyzing={true}
  />
</div>
);
};

export default PersonalInfo;