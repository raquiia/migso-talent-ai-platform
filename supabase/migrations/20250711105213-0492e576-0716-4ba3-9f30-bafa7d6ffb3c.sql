-- Create business rules table for mission eligibility
CREATE TABLE public.business_rules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  country_code TEXT NOT NULL,
  country_name TEXT NOT NULL,
  city_name TEXT NOT NULL,
  min_salary_annual INTEGER NOT NULL,
  max_salary_annual INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.business_rules ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access (for candidate evaluation)
CREATE POLICY "Business rules are viewable by everyone" 
ON public.business_rules 
FOR SELECT 
USING (is_active = true);

-- Create policy for admin management
CREATE POLICY "Admins can manage business rules" 
ON public.business_rules 
FOR ALL 
USING (is_admin(auth.uid()));

-- Insert the cities and salary ranges
INSERT INTO public.business_rules (country_code, country_name, city_name, min_salary_annual, max_salary_annual, currency) VALUES
-- France
('FR', 'France', 'Aix-en-Provence', 35000, 45000, 'EUR'),
('FR', 'France', 'Vitrolles', 35000, 45000, 'EUR'),
('FR', 'France', 'Bordeaux', 35000, 45000, 'EUR'),
('FR', 'France', 'Mérignac', 35000, 45000, 'EUR'),
('FR', 'France', 'Brest', 35000, 45000, 'EUR'),
('FR', 'France', 'Cherbourg-en-Cotentin', 35000, 45000, 'EUR'),
('FR', 'France', 'La Rochelle', 35000, 45000, 'EUR'),
('FR', 'France', 'Villeneuve d''Ascq', 35000, 45000, 'EUR'),
('FR', 'France', 'Lyon', 35000, 45000, 'EUR'),
('FR', 'France', 'Marseille', 35000, 45000, 'EUR'),
('FR', 'France', 'Saint-Herblain', 35000, 45000, 'EUR'),
('FR', 'France', 'Valbonne', 35000, 45000, 'EUR'),
('FR', 'France', 'Boulogne-Billancourt', 35000, 45000, 'EUR'),
('FR', 'France', 'Rennes', 35000, 45000, 'EUR'),
('FR', 'France', 'Saint-Nazaire', 35000, 45000, 'EUR'),
('FR', 'France', 'La Seyne-sur-Mer', 35000, 45000, 'EUR'),
('FR', 'France', 'Toulon', 35000, 45000, 'EUR'),
('FR', 'France', 'Saint-Avertin', 35000, 45000, 'EUR'),
('FR', 'France', 'Tours', 35000, 45000, 'EUR'),
-- Switzerland
('CH', 'Suisse', 'Lausanne', 75000, 140000, 'CHF'),
('CH', 'Suisse', 'Fribourg', 75000, 140000, 'CHF'),
('CH', 'Suisse', 'Bâle', 75000, 140000, 'CHF'),
('CH', 'Suisse', 'Genève', 75000, 140000, 'CHF'),
-- Spain
('ES', 'Espagne', 'Madrid', 25000, 40000, 'EUR'),
('ES', 'Espagne', 'Barcelone', 25000, 40000, 'EUR'),
('ES', 'Espagne', 'Séville', 25000, 40000, 'EUR');

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_business_rules_updated_at
BEFORE UPDATE ON public.business_rules
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();