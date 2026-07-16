// Mock data for Chat & Invitations feature

export const mockUsers = [
  {
    id: 'user_alima',
    name: 'SIMPORE Alima',
    role: 'Bachelier',
    avatar: 'A',
    institution: 'Lycée Provincial de Koudougou',
    domain: 'Série D',
    location: 'Koudougou',
    email: 'alima.simpore@gmail.com',
    telephone: '+226 70 12 34 56',
    bio: 'Future étudiante passionnée par les technologies et le développement informatique. Je cherche des informations sur la vie étudiante et les filières au BIT.'
  },
  {
    id: 'user_ibrahim',
    name: 'Ibrahim Diallo',
    role: 'Étudiant L3 (BIT)',
    avatar: 'I',
    institution: 'Burkina Institute of Technology',
    domain: 'Informatique & Technologies',
    location: 'Koudougou',
    email: 'ibrahim.diallo@bit.bf',
    telephone: '+226 76 89 90 21',
    bio: 'Étudiant en Licence 3 Informatique au BIT. Passionné de programmation web, cloud computing et mentor d\'étudiants pour leur orientation.'
  },
  {
    id: 'user_aminata',
    name: 'Aminata Konaté',
    role: 'Étudiante L2 (UNZ)',
    avatar: 'A',
    institution: 'Université Norbert Zongo',
    domain: 'Sciences Économiques & Gestion',
    location: 'Koudougou',
    email: 'aminata.k@unz.edu.bf',
    telephone: '+226 67 45 12 89',
    bio: 'Étudiante en deuxième année d\'économie. Membre active du club d\'entrepreneuriat étudiant de Koudougou.'
  },
  {
    id: 'user_marc',
    name: 'Marc Ouédraogo',
    role: 'Étudiant L1 (U-AUB)',
    avatar: 'M',
    institution: 'Université Aube Nouvelle',
    domain: 'Génie Civil',
    location: 'Ouagadougou',
    email: 'marc.ouedraogo@aubenouvelle.bf',
    telephone: '+226 50 23 87 45',
    bio: 'Étudiant en première année de génie civil. Adore le football et le dessin de plans architecturaux.'
  },
  {
    id: 'user_sarah',
    name: 'Sarah Traoré',
    role: 'Bachelier',
    avatar: 'S',
    institution: 'Lycée Nelson Mandela',
    domain: 'Série C',
    location: 'Ouagadougou',
    email: 'sarah.traore@outlook.com',
    telephone: '+226 71 56 43 90',
    bio: 'Récemment diplômée du baccalauréat série C. Intéressée par les classes préparatoires et les écoles d\'ingénieurs.'
  }
];

export const initialInvitations = [
  {
    id: 'inv_1',
    senderId: 'user_ibrahim',
    receiverId: 'user_alima',
    senderName: 'Ibrahim Diallo',
    senderRole: 'Étudiant L3 (BIT)',
    senderAvatar: 'I',
    message: 'Bonjour Alima, j\'ai vu tes questions sur la communauté. Je suis en L3 à BIT, si tu as besoin d\'aide pour ton inscription ou ton orientation, n\'hésite pas !',
    status: 'pending', // pending, accepted, declined
    date: 'il y a 2h'
  },
  {
    id: 'inv_2',
    senderId: 'user_aminata',
    receiverId: 'user_alima',
    senderName: 'Aminata Konaté',
    senderRole: 'Étudiante L2 (UNZ)',
    senderAvatar: 'A',
    message: 'Salut ! J\'ai vu que tu t\'intéresses aux filières de l\'UNZ. On peut échanger si tu veux des conseils sur la vie à Koudougou.',
    status: 'pending',
    date: 'il y a 1 jour'
  },
  {
    id: 'inv_3',
    senderId: 'user_alima',
    receiverId: 'user_marc',
    senderName: 'SIMPORE Alima',
    senderRole: 'Bachelier',
    senderAvatar: 'A',
    message: 'Bonjour Marc, je voulais avoir des informations sur les frais d\'inscription à l\'Université Aube Nouvelle.',
    status: 'accepted',
    date: 'il y a 3 jours'
  },
  {
    id: 'inv_4',
    senderId: 'user_sarah',
    receiverId: 'user_alima',
    senderName: 'Sarah Traoré',
    senderRole: 'Bachelier',
    senderAvatar: 'S',
    message: 'Salut Alima ! On était dans le même centre d\'examen pour le Bac. Tu penses aller dans quelle université l\'année prochaine ?',
    status: 'declined',
    date: 'il y a 5 jours'
  }
];

export const initialMessages = [
  // Conversation with Marc Ouédraogo (Accepted)
  {
    id: 'msg_1',
    senderId: 'user_alima',
    receiverId: 'user_marc',
    content: 'Bonjour Marc, je voulais avoir des informations sur les frais d\'inscription à l\'Université Aube Nouvelle.',
    timestamp: '14:22',
    date: 'il y a 3 jours',
    status: 'read'
  },
  {
    id: 'msg_2',
    senderId: 'user_marc',
    receiverId: 'user_alima',
    content: 'Salut Alima ! Les frais dépendent de la filière. Pour le Génie Civil, c\'est environ 750 000 FCFA par an pour la Licence.',
    timestamp: '14:45',
    date: 'il y a 3 jours',
    status: 'read'
  },
  {
    id: 'msg_3',
    senderId: 'user_alima',
    receiverId: 'user_marc',
    content: 'Ah d\'accord, merci ! Et est-ce qu\'il y a des bourses d\'études ou des réductions de frais ?',
    timestamp: '15:02',
    date: 'il y a 3 jours',
    status: 'read'
  },
  {
    id: 'msg_4',
    senderId: 'user_marc',
    receiverId: 'user_alima',
    content: 'Oui, ils offrent des réductions pour les mentions Bien et Très Bien au Bac. Tu as eu quelle mention ?',
    timestamp: '15:10',
    date: 'il y a 3 jours',
    status: 'read'
  },
  {
    id: 'msg_5',
    senderId: 'user_alima',
    receiverId: 'user_marc',
    content: 'J\'ai obtenu la mention Bien ! Donc ça pourrait m\'intéresser.',
    timestamp: '15:15',
    date: 'il y a 3 jours',
    status: 'read'
  },
  {
    id: 'msg_6',
    senderId: 'user_marc',
    receiverId: 'user_alima',
    content: 'Félicitations ! Dans ce cas, tu as droit à une réduction de 20% sur la scolarité. Je t\'enverrai la brochure en PDF si tu veux.',
    timestamp: '15:30',
    date: 'il y a 3 jours',
    status: 'read'
  }
];
