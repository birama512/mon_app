# Ma Messagerie
Application web de messagerie interne d'une entreprise

Ce projet contient :
- une API Laravel dans `mon_app_api`
- un frontend React dans `mon_app_react`
- un environnement Docker (Nginx, PHP, MySQL)

## Identifiants de connexion

### Compte admin

- Email : `aliounendiaye@gmail.com`
- Mot de passe : `aliounendiaye`

### Comptes utilisateurs

- Fallou Thioune
	- Email : `fallouthioune@gmail.com`
	- Mot de passe : `fallouthioune`

- Awa Diouf
	- Email : `awadiouf@gmail.com`
	- Mot de passe : `awadiouf`

- Ngone Fall Sow
	- Email : `ngonefallsow@gmail.com`
	- Mot de passe : `ngonefallsow`

- Ndeye Khady Syll
	- Email : `ndeyekhadysyll@gmail.com`
	- Mot de passe : `ndeyekhadysyll`

- Mohamed Ndiaye
	- Email : `mohamedndiaye@gmail.com`
	- Mot de passe : `mohamedndiaye`

- Mbene Diagne
	- Email : `mbenediagne@gmail.com`
	- Mot de passe : `mbenediagne`

## Guide d'utilisation de l'application

1. Ouvrir le lien du frontend dans le navigateur.
2. Se connecter avec l'un des comptes ci-dessus.
3. Acceder a la liste des contacts pour choisir un utilisateur ou creer une conversation.
4. Envoyer un message texte ou joindre un fichier dans une conversation.
5. Creer un groupe si besoin.
6. Consulter les notifications pour voir les nouveaux messages.
7. Note: Seul l'admin a la possibilite via son interface d'ajouter une personne. Ensuite la personne invitee peut creer son compte avec son mot de passe avec l'adresse e-mail qui lui a ete attribuee..

## Lancer le projet en ligne (rapide)

Le projet est heberge en ligne.

- Frontend (React) : hebergé sur vercel
https://mon-app-messagerie.vercel.app

- Backend (API Laravel) : hebergé sur render
https://mon-app-m76s.onrender.com

- Base de donnees (MySQL) : hebergee sur railway

## Lancer le projet en local (lent)

1. Démarrer les conteneurs Docker avec la commande:

    `docker compose up -d --build`

2. Vérifier que l'API et le frontend tournent correctement.

