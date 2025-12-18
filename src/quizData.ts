export type QuestionType = 'single' | 'multi' | 'text'
export type Domain = 'networking' | 'dbms' | 'oops' | 'development' | 'technical'

export type QuestionOption = {
  id: string
  label: string
}

export type Question = {
  id: string
  type: QuestionType
  domain: Domain
  question: string
  options?: QuestionOption[]
  correctAnswer: string[] // for text, use a single-element array
}

// Simple, readable quiz data. Easy to add or change questions.
// This bank focuses on networking, DBMS, OOP, and core CS concepts.
export const questionBank: Question[] = [
  {
    id: 'q1',
    type: 'single',
    domain: 'oops',
    question: 'In OOP, which concept allows a subclass to provide a specific implementation of a method already defined in its parent class?',
    options: [
      { id: 'encapsulation', label: 'Encapsulation' },
      { id: 'inheritance', label: 'Inheritance' },
      { id: 'polymorphism', label: 'Polymorphism (overriding)' },
      { id: 'abstraction', label: 'Abstraction' },
    ],
    correctAnswer: ['polymorphism'],
  },
  {
    id: 'q2',
    type: 'single',
    domain: 'oops',
    question: 'Which of these best describes encapsulation in OOP?',
    options: [
      { id: 'hiding-data', label: 'Hiding data behind methods and access modifiers' },
      { id: 'code-reuse', label: 'Reusing code through base classes' },
      { id: 'many-forms', label: 'Same method name with different behaviors' },
      { id: 'multiple-inheritance', label: 'Inheriting from many classes' },
    ],
    correctAnswer: ['hiding-data'],
  },
  {
    id: 'q3',
    type: 'multi',
    domain: 'oops',
    question: 'Which of the following are core OOP principles?',
    options: [
      { id: 'encapsulation', label: 'Encapsulation' },
      { id: 'polymorphism', label: 'Polymorphism' },
      { id: 'inheritance', label: 'Inheritance' },
      { id: 'normalization', label: 'Normalization' },
    ],
    correctAnswer: ['encapsulation', 'polymorphism', 'inheritance'],
  },
  {
    id: 'q4',
    type: 'single',
    domain: 'networking',
    question: 'In networking, which layer of the OSI model is responsible for routing packets between different networks?',
    options: [
      { id: 'data-link', label: 'Data Link layer' },
      { id: 'network', label: 'Network layer' },
      { id: 'transport', label: 'Transport layer' },
      { id: 'session', label: 'Session layer' },
    ],
    correctAnswer: ['network'],
  },
  {
    id: 'q5',
    type: 'single',
    domain: 'networking',
    question: 'Which protocol is connection-oriented and guarantees reliable data delivery?',
    options: [
      { id: 'tcp', label: 'TCP' },
      { id: 'udp', label: 'UDP' },
      { id: 'http', label: 'HTTP' },
      { id: 'ftp', label: 'FTP' },
    ],
    correctAnswer: ['tcp'],
  },
  {
    id: 'q6',
    type: 'single',
    domain: 'dbms',
    question: 'In DBMS, which key uniquely identifies a record in a table?',
    options: [
      { id: 'foreign', label: 'Foreign key' },
      { id: 'primary', label: 'Primary key' },
      { id: 'candidate', label: 'Candidate key' },
      { id: 'alternate', label: 'Alternate key' },
    ],
    correctAnswer: ['primary'],
  },
  {
    id: 'q7',
    type: 'multi',
    domain: 'dbms',
    question: 'Which of the following are valid SQL Data Manipulation Language (DML) commands?',
    options: [
      { id: 'select', label: 'SELECT' },
      { id: 'insert', label: 'INSERT' },
      { id: 'update', label: 'UPDATE' },
      { id: 'create', label: 'CREATE' },
    ],
    correctAnswer: ['select', 'insert', 'update'],
  },
  {
    id: 'q8',
    type: 'single',
    domain: 'dbms',
    question: 'What does “normalization” primarily help with in a relational database?',
    options: [
      { id: 'speed', label: 'Increasing network speed' },
      { id: 'redundancy', label: 'Reducing data redundancy and anomalies' },
      { id: 'encryption', label: 'Encrypting sensitive columns' },
      { id: 'indexing', label: 'Building faster indexes' },
    ],
    correctAnswer: ['redundancy'],
  },
  {
    id: 'q9',
    type: 'single',
    domain: 'networking',
    question: 'In networking, what is the purpose of a subnet mask?',
    options: [
      { id: 'identify-network', label: 'To identify the network and host portions of an IP address' },
      { id: 'encrypt', label: 'To encrypt all packets' },
      { id: 'compress', label: 'To compress data before sending' },
      { id: 'auth', label: 'To authenticate users' },
    ],
    correctAnswer: ['identify-network'],
  },
  {
    id: 'q10',
    type: 'single',
    domain: 'dbms',
    question: 'Which SQL statement is used to remove a table and all its data permanently?',
    options: [
      { id: 'delete', label: 'DELETE' },
      { id: 'drop', label: 'DROP' },
      { id: 'truncate', label: 'TRUNCATE' },
      { id: 'remove', label: 'REMOVE' },
    ],
    correctAnswer: ['drop'],
  },
  {
    id: 'q11',
    type: 'multi',
    domain: 'technical',
    question: 'Which of these are valid HTTP methods commonly used in REST APIs?',
    options: [
      { id: 'get', label: 'GET' },
      { id: 'post', label: 'POST' },
      { id: 'read', label: 'READ' },
      { id: 'delete', label: 'DELETE' },
    ],
    correctAnswer: ['get', 'post', 'delete'],
  },
  {
    id: 'q12',
    type: 'single',
    domain: 'oops',
    question: 'In OOP, what is an “abstract class”?',
    options: [
      { id: 'no-instance', label: 'A class that cannot be instantiated directly' },
      { id: 'no-methods', label: 'A class that has no methods at all' },
      { id: 'static-only', label: 'A class with only static methods' },
      { id: 'final', label: 'A class that cannot be extended' },
    ],
    correctAnswer: ['no-instance'],
  },
  {
    id: 'q13',
    type: 'single',
    domain: 'dbms',
    question: 'What does DBMS stand for?',
    options: [
      { id: 'data-basic', label: 'Data Basic Management System' },
      { id: 'database-management', label: 'Database Management System' },
      { id: 'data-binary', label: 'Data Binary Management Service' },
      { id: 'db-main', label: 'Database Main Storage' },
    ],
    correctAnswer: ['database-management'],
  },
  {
    id: 'q14',
    type: 'multi',
    domain: 'dbms',
    question: 'Which of the following are NoSQL database types?',
    options: [
      { id: 'document', label: 'Document store' },
      { id: 'key-value', label: 'Key-value store' },
      { id: 'graph', label: 'Graph database' },
      { id: 'relational', label: 'Relational table store' },
    ],
    correctAnswer: ['document', 'key-value', 'graph'],
  },
  {
    id: 'q15',
    type: 'single',
    domain: 'networking',
    question: 'In networking, which device operates at the Data Link layer of the OSI model?',
    options: [
      { id: 'router', label: 'Router' },
      { id: 'switch', label: 'Switch' },
      { id: 'repeater', label: 'Repeater' },
      { id: 'gateway', label: 'Gateway' },
    ],
    correctAnswer: ['switch'],
  },
  {
    id: 'q16',
    type: 'single',
    domain: 'oops',
    question: 'Which concept in OOP is most closely related to “is-a” relationship?',
    options: [
      { id: 'composition', label: 'Composition' },
      { id: 'inheritance', label: 'Inheritance' },
      { id: 'aggregation', label: 'Aggregation' },
      { id: 'association', label: 'Association' },
    ],
    correctAnswer: ['inheritance'],
  },
  {
    id: 'q17',
    type: 'multi',
    domain: 'dbms',
    question: 'Which of these are valid SQL constraints you can apply to a column?',
    options: [
      { id: 'not-null', label: 'NOT NULL' },
      { id: 'unique', label: 'UNIQUE' },
      { id: 'check', label: 'CHECK' },
      { id: 'loop', label: 'LOOP' },
    ],
    correctAnswer: ['not-null', 'unique', 'check'],
  },
  {
    id: 'q18',
    type: 'single',
    domain: 'networking',
    question: 'Which layer of the OSI model is responsible for end-to-end error recovery and flow control?',
    options: [
      { id: 'physical', label: 'Physical layer' },
      { id: 'network', label: 'Network layer' },
      { id: 'transport', label: 'Transport layer' },
      { id: 'presentation', label: 'Presentation layer' },
    ],
    correctAnswer: ['transport'],
  },
  {
    id: 'q19',
    type: 'single',
    domain: 'dbms',
    question: 'In DBMS, which join returns all rows from both tables, matching rows where possible?',
    options: [
      { id: 'inner', label: 'INNER JOIN' },
      { id: 'left', label: 'LEFT JOIN' },
      { id: 'right', label: 'RIGHT JOIN' },
      { id: 'full', label: 'FULL OUTER JOIN' },
    ],
    correctAnswer: ['full'],
  },
  {
    id: 'q20',
    type: 'multi',
    domain: 'networking',
    question: 'Which of these statements about TCP are true?',
    options: [
      { id: 'reliable', label: 'It provides reliable delivery' },
      { id: 'ordered', label: 'It guarantees ordered packets' },
      { id: 'connectionless', label: 'It is connectionless' },
      { id: 'handshake', label: 'It uses a three-way handshake to establish a connection' },
    ],
    correctAnswer: ['reliable', 'ordered', 'handshake'],
  },
  {
    id: 'q21',
    type: 'single',
    domain: 'dbms',
    question: 'What is the main purpose of an index in a relational database table?',
    options: [
      { id: 'encrypt', label: 'To encrypt data' },
      { id: 'speed', label: 'To speed up search and query operations' },
      { id: 'backup', label: 'To create automatic backups' },
      { id: 'normalize', label: 'To normalize the schema' },
    ],
    correctAnswer: ['speed'],
  },
  {
    id: 'q22',
    type: 'single',
    domain: 'networking',
    question: 'Which addressing scheme is used at the Network layer of the OSI model?',
    options: [
      { id: 'mac', label: 'MAC address' },
      { id: 'ip', label: 'IP address' },
      { id: 'port', label: 'Port number' },
      { id: 'url', label: 'URL' },
    ],
    correctAnswer: ['ip'],
  },
  {
    id: 'q23',
    type: 'single',
    domain: 'oops',
    question: 'In OOP, what is “composition”?',
    options: [
      { id: 'has-a', label: 'A “has-a” relationship where one object owns another' },
      { id: 'is-a', label: 'An “is-a” relationship between base and derived types' },
      { id: 'overriding', label: 'Overriding a base class method' },
      { id: 'overloading', label: 'Using the same method name with different parameters' },
    ],
    correctAnswer: ['has-a'],
  },
  {
    id: 'q24',
    type: 'multi',
    domain: 'dbms',
    question: 'Which of the following can help improve database performance?',
    options: [
      { id: 'proper-index', label: 'Creating proper indexes' },
      { id: 'denormalize', label: 'Denormalizing carefully used tables' },
      { id: 'duplicate-data', label: 'Randomly duplicating data' },
      { id: 'analyze-queries', label: 'Analyzing and optimizing slow queries' },
    ],
    correctAnswer: ['proper-index', 'denormalize', 'analyze-queries'],
  },
  {
    id: 'q25',
    type: 'single',
    domain: 'dbms',
    question: 'Which of these best describes a foreign key in a relational database?',
    options: [
      { id: 'self-key', label: 'A key that uniquely identifies a row in its own table' },
      { id: 'link-key', label: 'A key that links to the primary key of another table' },
      { id: 'temp-key', label: 'A temporary key used during transactions only' },
      { id: 'index-key', label: 'An index used only for performance' },
    ],
    correctAnswer: ['link-key'],
  },
]


