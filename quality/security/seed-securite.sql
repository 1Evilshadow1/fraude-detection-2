-- Jeu de données de test pour les tests de sécurité dynamiques (base MySQL jetable, JAMAIS en production).
-- Mots de passe (hachés BCrypt, coût 10) :  Admin@1234 / ProfA@1234 / ProfB@1234
-- Chargement : docker exec -i examguard-mysql-test mysql -uroot -proot railway < quality/security/seed-securite.sql
DELETE FROM rapport; DELETE FROM copie; DELETE FROM examen;
DELETE FROM user_tab; DELETE FROM professeur_tab; DELETE FROM etudiant_tab;

INSERT INTO user_tab (id, date, actif, email, password, name, prenom, role) VALUES
 (1000, NOW(), 1, 'admin@enicar.tn', '$2a$10$fplxVPCHCz3gvMsmtEIy0ucgseFdRig9Ls96ahQFJMtvv7nOV6wHO', 'Admin', 'Systeme', 'ADMIN');

INSERT INTO professeur_tab (id, date, actif, email, password, name, prenom, role, departement, grade) VALUES
 (1001, NOW(), 1, 'profa@enicar.tn', '$2a$10$KD0yotxFyZt5wKFtz7aaYOXjFZii6nPfKD8p5xWOmcfXKyUHOxKEy', 'Alpha', 'Prof', 'PROFESSEUR', 'Informatique', 'Maitre assistant'),
 (1002, NOW(), 1, 'profb@enicar.tn', '$2a$10$Op4eNA/We1hM6xxcnQjv9OAuDSbNXs/o1zPVa3McbA6iuPLj0t0ya', 'Beta', 'Prof', 'PROFESSEUR', 'Informatique', 'Maitre assistant');

INSERT INTO etudiant_tab (id, date, actif, email, password, name, prenom, role, filiere, groupe, matricule, niveau) VALUES
 (2001, NOW(), 1, 'etu1@enicar.tn', 'x', 'Ben Ali', 'Sami', 'ETUDIANT', 'GL', 'G1', 'M2001', '3'),
 (2002, NOW(), 1, 'etu2@enicar.tn', 'x', 'Trabelsi', 'Nour', 'ETUDIANT', 'GL', 'G1', 'M2002', '3');
