CREATE TABLE personnes (
  id_personne VARCHAR(50) PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  prenoms VARCHAR(100),
  sexe CHAR(1),
  telephone VARCHAR(20),
  adresse VARCHAR(255),
  statut VARCHAR(50),
  email VARCHAR(100),
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE baptemes (
  id_bapteme VARCHAR(50) PRIMARY KEY,
  id_personne VARCHAR(50),
  date_bapteme DATE,
  lieu VARCHAR(255),
  pasteur VARCHAR(100),
  observations TEXT,
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_personne) REFERENCES personnes(id_personne) ON DELETE CASCADE
);

CREATE TABLE mariages (
  id_mariage VARCHAR(50) PRIMARY KEY,
  id_epoux VARCHAR(50),
  id_epouse VARCHAR(50),
  date_mariage DATE,
  lieu VARCHAR(255),
  pasteur VARCHAR(100),
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_epoux) REFERENCES personnes(id_personne),
  FOREIGN KEY (id_epouse) REFERENCES personnes(id_personne)
);

CREATE TABLE consecrations_bebes (
  id_consecration VARCHAR(50) PRIMARY KEY,
  nom_bebe VARCHAR(100),
  date_naissance DATE,
  date_consecration DATE,
  id_pere VARCHAR(50),
  id_mere VARCHAR(50),
  pasteur VARCHAR(100),
  lieu VARCHAR(255),
  observations TEXT,
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_pere) REFERENCES personnes(id_personne),
  FOREIGN KEY (id_mere) REFERENCES personnes(id_personne)
);

CREATE TABLE cotisations (
  id_cotisation VARCHAR(50) PRIMARY KEY,
  id_personne VARCHAR(50),
  montant_fcfa DECIMAL(10, 2),
  date_cotisation DATE,
  type_cotisation VARCHAR(50),
  mode_paiement VARCHAR(50),
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_personne) REFERENCES personnes(id_personne) ON DELETE CASCADE
);

CREATE TABLE evenements (
  id_evenement VARCHAR(50) PRIMARY KEY,
  titre VARCHAR(255),
  date_evenement DATE,
  heure TIME,
  lieu VARCHAR(255),
  description TEXT,
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE presences (
  id_presence VARCHAR(50) PRIMARY KEY,
  id_personne VARCHAR(50),
  id_evenement VARCHAR(50),
  statut VARCHAR(20),
  date_enregistrement TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_personne) REFERENCES personnes(id_personne) ON DELETE CASCADE,
  FOREIGN KEY (id_evenement) REFERENCES evenements(id_evenement) ON DELETE CASCADE
);