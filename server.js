require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Connexion MySQL ───────────────────────────────────────
const pool = mysql.createPool({
  host:     process.env.DB_HOST     || '127.0.0.1',
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'eglise_orbaff',
  waitForConnections: true,
  connectionLimit: 10,
});

// ─── Utilitaire ───────────────────────────────────────────
const db = async (sql, params = []) => {
  const [rows] = await pool.execute(sql, params);
  return rows;
};

// ══════════════════════════════════════════════════════════
//  STATISTIQUES
// ══════════════════════════════════════════════════════════
app.get('/api/stats', async (req, res) => {
  try {
    const [stats] = await pool.execute('SELECT * FROM vue_statistiques');
    res.json(stats[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ══════════════════════════════════════════════════════════
//  MEMBRES / PERSONNES
// ══════════════════════════════════════════════════════════
app.get('/api/membres', async (req, res) => {
  try {
    const rows = await db(`
      SELECT p.*, 
        COALESCE(SUM(c.montant_fcfa),0) AS total_cotisations,
        COUNT(c.id_cotisation) AS nb_cotisations
      FROM personnes p
      LEFT JOIN cotisations c ON c.id_personne = p.id_personne
      GROUP BY p.id_personne
      ORDER BY p.nom, p.prenoms
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/membres/:id', async (req, res) => {
  try {
    const rows = await db('SELECT * FROM personnes WHERE id_personne = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Membre introuvable' });
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/membres', async (req, res) => {
  try {
    const { id_personne, nom, prenoms, sexe, date_naissance, telephone, adresse, statut, email } = req.body;
    await db(
      `INSERT INTO personnes (id_personne,nom,prenoms,sexe,date_naissance,telephone,adresse,statut,email)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [id_personne, nom, prenoms, sexe, date_naissance||null, telephone||null, adresse||null, statut||'Membre', email||null]
    );
    res.json({ success: true, message: 'Membre ajouté avec succès' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/membres/:id', async (req, res) => {
  try {
    const { nom, prenoms, sexe, date_naissance, telephone, adresse, statut, email } = req.body;
    await db(
      `UPDATE personnes SET nom=?,prenoms=?,sexe=?,date_naissance=?,telephone=?,adresse=?,statut=?,email=?
       WHERE id_personne=?`,
      [nom, prenoms, sexe, date_naissance||null, telephone||null, adresse||null, statut, email||null, req.params.id]
    );
    res.json({ success: true, message: 'Membre mis à jour' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/membres/:id', async (req, res) => {
  try {
    await db('DELETE FROM personnes WHERE id_personne=?', [req.params.id]);
    res.json({ success: true, message: 'Membre supprimé' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ══════════════════════════════════════════════════════════
//  BAPTÊMES
// ══════════════════════════════════════════════════════════
app.get('/api/baptemes', async (req, res) => {
  try {
    const rows = await db(`
      SELECT b.*, CONCAT(p.nom,' ',p.prenoms) AS nom_complet
      FROM baptemes b
      LEFT JOIN personnes p ON p.id_personne = b.id_personne
      ORDER BY b.date_bapteme DESC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/baptemes', async (req, res) => {
  try {
    const { id_bapteme, id_personne, date_bapteme, lieu, pasteur, observations } = req.body;
    await db(
      `INSERT INTO baptemes (id_bapteme,id_personne,date_bapteme,lieu,pasteur,observations)
       VALUES (?,?,?,?,?,?)`,
      [id_bapteme, id_personne, date_bapteme||null, lieu||null, pasteur||null, observations||null]
    );
    res.json({ success: true, message: 'Baptême enregistré' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/baptemes/:id', async (req, res) => {
  try {
    const { id_personne, date_bapteme, lieu, pasteur, observations } = req.body;
    await db(
      `UPDATE baptemes SET id_personne=?,date_bapteme=?,lieu=?,pasteur=?,observations=?
       WHERE id_bapteme=?`,
      [id_personne, date_bapteme||null, lieu||null, pasteur||null, observations||null, req.params.id]
    );
    res.json({ success: true, message: 'Baptême mis à jour' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/baptemes/:id', async (req, res) => {
  try {
    await db('DELETE FROM baptemes WHERE id_bapteme=?', [req.params.id]);
    res.json({ success: true, message: 'Baptême supprimé' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ══════════════════════════════════════════════════════════
//  MARIAGES
// ══════════════════════════════════════════════════════════
app.get('/api/mariages', async (req, res) => {
  try {
    const rows = await db(`
      SELECT m.*,
        CONCAT(p1.nom,' ',p1.prenoms) AS nom_epoux,
        CONCAT(p2.nom,' ',p2.prenoms) AS nom_epouse
      FROM mariages m
      LEFT JOIN personnes p1 ON p1.id_personne = m.id_epoux
      LEFT JOIN personnes p2 ON p2.id_personne = m.id_epouse
      ORDER BY m.date_mariage DESC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/mariages', async (req, res) => {
  try {
    const { id_mariage, id_epoux, id_epouse, date_mariage, lieu, pasteur } = req.body;
    await db(
      `INSERT INTO mariages (id_mariage,id_epoux,id_epouse,date_mariage,lieu,pasteur)
       VALUES (?,?,?,?,?,?)`,
      [id_mariage, id_epoux||null, id_epouse||null, date_mariage||null, lieu||null, pasteur||null]
    );
    res.json({ success: true, message: 'Mariage enregistré' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/mariages/:id', async (req, res) => {
  try {
    const { id_epoux, id_epouse, date_mariage, lieu, pasteur } = req.body;
    await db(
      `UPDATE mariages SET id_epoux=?,id_epouse=?,date_mariage=?,lieu=?,pasteur=?
       WHERE id_mariage=?`,
      [id_epoux||null, id_epouse||null, date_mariage||null, lieu||null, pasteur||null, req.params.id]
    );
    res.json({ success: true, message: 'Mariage mis à jour' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/mariages/:id', async (req, res) => {
  try {
    await db('DELETE FROM mariages WHERE id_mariage=?', [req.params.id]);
    res.json({ success: true, message: 'Mariage supprimé' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ══════════════════════════════════════════════════════════
//  COTISATIONS
// ══════════════════════════════════════════════════════════
app.get('/api/cotisations', async (req, res) => {
  try {
    const rows = await db(`
      SELECT c.*, CONCAT(p.nom,' ',p.prenoms) AS nom_complet
      FROM cotisations c
      LEFT JOIN personnes p ON p.id_personne = c.id_personne
      ORDER BY c.date_cotisation DESC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/cotisations', async (req, res) => {
  try {
    const { id_cotisation, id_personne, montant_fcfa, date_cotisation, type_cotisation, mode_paiement } = req.body;
    await db(
      `INSERT INTO cotisations (id_cotisation,id_personne,montant_fcfa,date_cotisation,type_cotisation,mode_paiement)
       VALUES (?,?,?,?,?,?)`,
      [id_cotisation, id_personne||null, montant_fcfa, date_cotisation||null, type_cotisation||null, mode_paiement||null]
    );
    res.json({ success: true, message: 'Cotisation enregistrée' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/cotisations/:id', async (req, res) => {
  try {
    const { id_personne, montant_fcfa, date_cotisation, type_cotisation, mode_paiement } = req.body;
    const existing = await db('SELECT * FROM cotisations WHERE id_cotisation=?', [req.params.id]);
    if (!existing.length) return res.status(404).json({ error: 'Cotisation introuvable' });
    await db(
      `UPDATE cotisations SET id_personne=?,montant_fcfa=?,date_cotisation=?,type_cotisation=?,mode_paiement=?
       WHERE id_cotisation=?`,
      [id_personne||null, montant_fcfa, date_cotisation||null, type_cotisation||null, mode_paiement||null, req.params.id]
    );
    res.json({ success: true, message: 'Cotisation mise à jour' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/cotisations/:id', async (req, res) => {
  try {
    await db('DELETE FROM cotisations WHERE id_cotisation=?', [req.params.id]);
    res.json({ success: true, message: 'Cotisation supprimée' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ══════════════════════════════════════════════════════════
//  CONSÉCRATIONS DE BÉBÉS
// ══════════════════════════════════════════════════════════
app.get('/api/consecrations', async (req, res) => {
  try {
    const rows = await db(`
      SELECT cb.*,
        CONCAT(p1.nom,' ',p1.prenoms) AS nom_pere,
        CONCAT(p2.nom,' ',p2.prenoms) AS nom_mere
      FROM consecrations_bebes cb
      LEFT JOIN personnes p1 ON p1.id_personne = cb.id_pere
      LEFT JOIN personnes p2 ON p2.id_personne = cb.id_mere
      ORDER BY cb.date_consecration DESC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/consecrations', async (req, res) => {
  try {
    const { id_consecration, nom_bebe, date_naissance, date_consecration, id_pere, id_mere, pasteur, lieu, observations } = req.body;
    await db(
      `INSERT INTO consecrations_bebes (id_consecration,nom_bebe,date_naissance,date_consecration,id_pere,id_mere,pasteur,lieu,observations)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [id_consecration, nom_bebe, date_naissance||null, date_consecration||null, id_pere||null, id_mere||null, pasteur||null, lieu||null, observations||null]
    );
    res.json({ success: true, message: 'Consécration enregistrée' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/consecrations/:id', async (req, res) => {
  try {
    const { nom_bebe, date_naissance, date_consecration, id_pere, id_mere, pasteur, lieu, observations } = req.body;
    await db(
      `UPDATE consecrations_bebes SET nom_bebe=?,date_naissance=?,date_consecration=?,id_pere=?,id_mere=?,pasteur=?,lieu=?,observations=?
       WHERE id_consecration=?`,
      [nom_bebe, date_naissance||null, date_consecration||null, id_pere||null, id_mere||null, pasteur||null, lieu||null, observations||null, req.params.id]
    );
    res.json({ success: true, message: 'Consécration mise à jour' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/consecrations/:id', async (req, res) => {
  try {
    await db('DELETE FROM consecrations_bebes WHERE id_consecration=?', [req.params.id]);
    res.json({ success: true, message: 'Consécration supprimée' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ══════════════════════════════════════════════════════════
//  PRÉSENCES
// ══════════════════════════════════════════════════════════
app.get('/api/presences', async (req, res) => {
  try {
    const rows = await db(`
      SELECT pr.*,
        CONCAT(p.nom,' ',p.prenoms) AS nom_complet,
        e.titre AS titre_evenement
      FROM presences pr
      LEFT JOIN personnes p ON p.id_personne = pr.id_personne
      LEFT JOIN evenements e ON e.id_evenement = pr.id_evenement
      ORDER BY pr.id_presence DESC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/presences', async (req, res) => {
  try {
    const { id_presence, id_personne, id_evenement, statut } = req.body;
    await db(
      `INSERT INTO presences (id_presence,id_personne,id_evenement,statut) VALUES (?,?,?,?)`,
      [id_presence, id_personne||null, id_evenement||null, statut||'Présent']
    );
    res.json({ success: true, message: 'Présence enregistrée' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/presences/:id', async (req, res) => {
  try {
    await db('DELETE FROM presences WHERE id_presence=?', [req.params.id]);
    res.json({ success: true, message: 'Présence supprimée' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ══════════════════════════════════════════════════════════
//  ÉVÉNEMENTS
// ══════════════════════════════════════════════════════════
app.get('/api/evenements', async (req, res) => {
  try {
    const rows = await db('SELECT * FROM evenements ORDER BY date_evenement DESC');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/evenements', async (req, res) => {
  try {
    const { id_evenement, titre, date_evenement, heure, lieu, description } = req.body;
    await db(
      `INSERT INTO evenements (id_evenement,titre,date_evenement,heure,lieu,description) VALUES (?,?,?,?,?,?)`,
      [id_evenement, titre, date_evenement||null, heure||null, lieu||null, description||null]
    );
    res.json({ success: true, message: 'Événement créé' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/evenements/:id', async (req, res) => {
  try {
    await db('DELETE FROM evenements WHERE id_evenement=?', [req.params.id]);
    res.json({ success: true, message: 'Événement supprimé' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── Route principale → app ─────────────────────────────
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Démarrage ──────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅  ORBAFF App démarrée sur http://localhost:${PORT}`);
});
