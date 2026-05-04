<<<<<<< HEAD
# 🏛️ ORBAFF — Application de Gestion d'Église

## Prérequis
- Node.js (https://nodejs.org) — télécharge la version LTS
- XAMPP avec MySQL démarré
- La base de données `eglise_orbaff` déjà importée

---

## Installation (1 seule fois)

1. Décompresse le dossier `orbaff-app` sur ton PC (ex: Bureau)
2. Ouvre un terminal dans le dossier :
   - Clic droit sur le dossier → "Ouvrir dans le terminal"
   - Ou dans VSCode : Terminal > Nouveau terminal
3. Installe les dépendances :
   ```
   npm install
   ```

---

## Démarrage

1. **Lance XAMPP** et démarre **MySQL**
2. Dans le terminal du dossier orbaff-app :
   ```
   npm start
   ```
3. Ouvre ton navigateur sur :
   ```
   http://localhost:3000
   ```

---

## Configuration (.env)

Si ton MySQL a un mot de passe, modifie le fichier `.env` :
```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=ton_mot_de_passe
DB_NAME=eglise_orbaff
PORT=3000
```

---

## Fonctionnalités

- ✅ Tableau de bord avec statistiques en temps réel
- ✅ Gestion des membres (ajouter, modifier, supprimer)
- ✅ Registre des baptêmes
- ✅ Registre des mariages
- ✅ Consécrations de bébés
- ✅ Suivi des cotisations (dîmes, offrandes, dons)
- ✅ Registre des présences
- ✅ Recherche et filtrage
- ✅ Interface responsive (PC et mobile)

---

## Accès depuis un autre PC (réseau local)

1. Note l'adresse IP de ton PC (ex: 192.168.1.5)
2. Depuis un autre PC sur le même réseau :
   ```
   http://192.168.1.5:3000
   ```
=======
# orbaff-app
>>>>>>> a4e24df59c06015d6bdc8892ebe0e002be4d5fb1
