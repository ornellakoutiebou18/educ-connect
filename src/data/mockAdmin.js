// ── Mock data for Admin Space ──────────────────────────────────────────────

export const mockAdminUsers = [
  {
    id: 'u001', avatar: 'A', prenom: 'Alima',    nom: 'SIMPORE',
    email: 'alima.simpore@gmail.com',      role: 'Bachelier',
    ville: 'Koudougou', status: 'pending',  doc: 'Relevé de notes Bac D',
    inscription: '05 Juin 2026',
  },
  {
    id: 'u002', avatar: 'I', prenom: 'Ibrahim',  nom: 'Diallo',
    email: 'ibrahim.diallo@bit.bf',        role: 'Étudiant',
    ville: 'Koudougou', status: 'verified', doc: 'Carte étudiante BIT',
    inscription: '01 Juin 2026',
  },
  {
    id: 'u003', avatar: 'A', prenom: 'Aminata',  nom: 'Konaté',
    email: 'aminata.k@unz.edu.bf',         role: 'Étudiant',
    ville: 'Koudougou', status: 'verified', doc: 'Certificat de scolarité UNZ',
    inscription: '28 Mai 2026',
  },
  {
    id: 'u004', avatar: 'M', prenom: 'Marc',     nom: 'Ouédraogo',
    email: 'marc.ouedraogo@aubenouvelle.bf', role: 'Étudiant',
    ville: 'Ouagadougou', status: 'pending', doc: 'Attestation d\'inscription U-AUB',
    inscription: '07 Juin 2026',
  },
  {
    id: 'u005', avatar: 'S', prenom: 'Sarah',    nom: 'Traoré',
    email: 'sarah.traore@outlook.com',     role: 'Bachelier',
    ville: 'Ouagadougou', status: 'suspended', doc: 'Brevet de Bac C',
    inscription: '03 Juin 2026',
  },
  {
    id: 'u006', avatar: 'F', prenom: 'Fatou',    nom: 'Bah',
    email: 'fatou.bah@gmail.com',          role: 'Bachelier',
    ville: 'Bobo-Dioulasso', status: 'pending', doc: 'Relevé de notes Bac A4',
    inscription: '09 Juin 2026',
  },
];

export const mockAdminSchools = [
  {
    id: 's001', sigle: 'BIT', nom: 'Burkina Institute of Technology',
    ville: 'Koudougou', type: 'Privé',    domaine: 'Sciences & Technologie',
    etudiants: 2000, professeurs: 56, sponsor: true,
    status: 'active', datePartenarit: '10 Jan 2025',
  },
  {
    id: 's002', sigle: 'UNZ', nom: 'Université Norbert Zongo',
    ville: 'Koudougou', type: 'Public',   domaine: 'Sciences Humaines & Économie',
    etudiants: 8500, professeurs: 210, sponsor: false,
    status: 'active', datePartenarit: '15 Fév 2025',
  },
  {
    id: 's003', sigle: 'U-AUB', nom: 'Université Aube Nouvelle',
    ville: 'Ouagadougou', type: 'Privé', domaine: 'Génie Civil & Architecture',
    etudiants: 1200, professeurs: 48, sponsor: true,
    status: 'pending', datePartenarit: '01 Juin 2026',
  },
  {
    id: 's004', sigle: 'UPB', nom: 'Université Polytechnique de Bobo-Dioulasso',
    ville: 'Bobo-Dioulasso', type: 'Public', domaine: 'Polytechnique',
    etudiants: 5400, professeurs: 130, sponsor: false,
    status: 'pending', datePartenarit: '07 Juin 2026',
  },
];

export const mockAdminEvents = [
  {
    id: 'e001', titre: 'Journées Portes Ouvertes — BIT',
    ecole: 'BIT', ville: 'Koudougou', type: 'JPO',
    date: '15 Mars 2026', heure: '08h00 – 16h00',
    description: 'Venez découvrir le campus, rencontrer les équipes pédagogiques et visiter les laboratoires.',
    capacite: 1000, inscrits: 680, status: 'approved',
  },
  {
    id: 'e002', titre: 'Forum Orientation 2026 — UNZ',
    ecole: 'UNZ', ville: 'Koudougou', type: 'Forum',
    date: '22 Mars 2026', heure: '09h00 – 14h00',
    description: 'Présentation des filières et des débouchés pour les nouvelles bacheliers.',
    capacite: 2000, inscrits: 342, status: 'pending',
  },
  {
    id: 'e003', titre: 'Hackathon Génie Logiciel — BIT',
    ecole: 'BIT', ville: 'Koudougou', type: 'Compétition',
    date: '05 Avr 2026', heure: '08h00 – 18h00',
    description: 'Compétition de développement logiciel sur 10 heures pour les étudiants inscrits.',
    capacite: 150, inscrits: 89, status: 'pending',
  },
  {
    id: 'e004', titre: 'Conférence IA & Futur du Travail',
    ecole: 'U-AUB', ville: 'Ouagadougou', type: 'Conférence',
    date: '18 Avr 2026', heure: '14h00 – 17h00',
    description: 'Table ronde sur l\'impact de l\'Intelligence Artificielle sur le marché du travail en Afrique.',
    capacite: 300, inscrits: 201, status: 'approved',
  },
];

export const mockAdminReports = [
  {
    id: 'r001', type: 'Fil de discussion',
    auteur: 'Alima S.', contenu: '"Tout le monde sait que l\'UNZ est nulle. N\'y allez jamais."',
    signalePar: 'Ibrahim D.', raison: 'Contenu offensant', date: '08 Juin 2026', status: 'pending',
  },
  {
    id: 'r002', type: 'Commentaire',
    auteur: 'Inconnu', contenu: '"Achetez vos diplômes sur ce lien → spam-link.cm"',
    signalePar: 'Aminata K.', raison: 'Spam / Lien suspect', date: '07 Juin 2026', status: 'pending',
  },
  {
    id: 'r003', type: 'Profil',
    auteur: 'FakeUser99', contenu: 'Profil usurpant l\'identité d\'un professeur du BIT.',
    signalePar: 'Marc O.', raison: 'Usurpation d\'identité', date: '06 Juin 2026', status: 'resolved',
  },
  {
    id: 'r004', type: 'Fil de discussion',
    auteur: 'Sarah T.', contenu: '"Rejoignez mon groupe WhatsApp pour des cours gratuits (lien suspect)"',
    signalePar: 'Fatou B.', raison: 'Spam', date: '05 Juin 2026', status: 'resolved',
  },
];

export const mockAdminStats = {
  weekly: [
    { label: 'Lun', inscrits: 12, actifs: 80 },
    { label: 'Mar', inscrits: 28, actifs: 105 },
    { label: 'Mer', inscrits: 19, actifs: 93 },
    { label: 'Jeu', inscrits: 35, actifs: 140 },
    { label: 'Ven', inscrits: 22, actifs: 118 },
    { label: 'Sam', inscrits: 41, actifs: 87 },
    { label: 'Dim', inscrits: 17, actifs: 65 },
  ],
  topDomains: [
    { label: 'Informatique', value: 38 },
    { label: 'Économie', value: 24 },
    { label: 'Génie Civil', value: 18 },
    { label: 'Biologie', value: 12 },
    { label: 'Droit', value: 8 },
  ],
};
