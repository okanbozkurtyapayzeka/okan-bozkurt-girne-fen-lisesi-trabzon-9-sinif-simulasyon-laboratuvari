export type SubjectId = 'matematik' | 'fizik' | 'kimya' | 'biyoloji';

export type PageId =
  | 'home'
  | 'matematik'
  | 'fizik'
  | 'kimya'
  | 'biyoloji'
  | 'soru-bankasi'
  | 'raporlar'
  | 'sozluk'
  | 'kaynakca'
  | 'hakkinda';

export type CurriculumTag = 'Zorunlu MEB Kazanımı' | 'İleri Keşif';

export interface LabModuleMeta {
  id: string;
  subject: SubjectId;
  order: number;
  title: string;
  themeName: string;
  curriculumCode: string;
  curriculumTag: CurriculumTag;
  shortDesc: string;
  discoverText: string;
  scientificExplanation: string;
  experimentGoal: string;
  variables: {
    independent: string;
    dependent: string;
    controlled: string;
  };
  defaultPredictionPrompt: string;
  expectedInsight: string;
  scientificSkills: string[];
  examSkills: string[];
  referenceIds: string[];
}

export type QuestionType =
  | 'Çoktan Seçmeli'
  | 'Açık Uçlu'
  | 'Kısa Cevaplı'
  | 'Grafik Yorumlama'
  | 'Tablo Yorumlama'
  | 'Deney Değerlendirme'
  | 'Görsel Analiz'
  | 'Neden-Sonuç İlişkisi'
  | 'Yeni Nesil Beceri Temelli';

export type DifficultyLevel = 'Temel' | 'Orta' | 'İleri (Fen Lisesi)';

export interface QuestionItem {
  id: string;
  subject: SubjectId;
  moduleId: string;
  topic: string;
  curriculumCode: string;
  difficulty: DifficultyLevel;
  type: QuestionType;
  stem: string;
  visualNote?: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface LabReportRecord {
  id: string;
  createdAt: string;
  subject: SubjectId;
  moduleId: string;
  moduleTitle: string;
  curriculumCode: string;
  studentName: string;
  prediction: string;
  observedData: string;
  scientificConclusion: string;
  predictionMatched: 'doğrulandı' | 'kısmen' | 'revize-edildi';
  completedSteps: number[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  subject: SubjectId;
  definition: string;
  formulaOrUnit?: string;
  curriculumCode: string;
}

export type ReferenceCategory =
  | 'meb'
  | 'matematik'
  | 'fizik'
  | 'kimya'
  | 'biyoloji'
  | 'bilimsel-yayin'
  | 'etkilesimli'
  | 'gorsel-lisans'
  | 'teknik';

export interface ReferenceItem {
  id: string;
  category: ReferenceCategory;
  title: string;
  institution: string;
  authorOrUnit: string;
  publishYear: string;
  url: string;
  accessDate: string;
  usedIn: string;
  license?: string;
}
