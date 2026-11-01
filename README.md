# The Chill Corner Bot

Bot Discord de modération écrit avec discord.js v14. Il est né d'un besoin concret : le salon galerie d'un serveur se remplissait de messages texte, et il fallait le nettoyer automatiquement.

![Node.js](https://img.shields.io/badge/Node.js-16.11%2B-339933?logo=nodedotjs&logoColor=white)
![discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?logo=discord&logoColor=white)
![DeepL](https://img.shields.io/badge/API-DeepL-0F2B46)
![OpenWeather](https://img.shields.io/badge/API-OpenWeatherMap-EB6E4B)

## Fonctionnalités

**Protection du salon galerie** : tout message sans pièce jointe ni lien posté dans le salon configuré est supprimé, et son auteur reçoit un message privé d'explication.

**Commandes slash**

| Commande | Rôle |
|---|---|
| `/purge` | Menu guidé : choix du salon, puis du type de messages à supprimer (images, liens, messages de bots ou texte seul) |
| `/clear` | Suppression en masse de 1 à 100 messages dans le salon courant |
| `/kick` | Expulser un membre, avec un motif |
| `/ban` | Bannir un membre, avec un motif |
| `/mute` | Exclusion temporaire (timeout natif de Discord) pour une durée en minutes |
| `/translate` | Traduction d'un texte vers une langue cible avec l'API DeepL |
| `/météo` | Météo actuelle d'une ville avec l'API OpenWeatherMap |
| `/meme` | Un mème au hasard |

Les commandes de modération ne sont proposées qu'aux membres qui ont la permission Discord correspondante (gérer les messages, expulser, bannir…).

## Architecture

Les commandes et les événements sont chargés automatiquement au démarrage : ajouter une commande revient à déposer un fichier dans `src/commands/<catégorie>/`.

```
├── deploy-commands.js        # Enregistre les commandes slash auprès de Discord
└── src/
    ├── index.js              # Point d'entrée
    ├── handlers/             # Chargement automatique des commandes et des événements
    ├── events/               # ready, interactionCreate, messageCreate (protection de la galerie)
    └── commands/
        ├── moderation/       # purge, clear, kick, ban, mute
        ├── utility/          # translate, météo
        └── fun/              # meme
```

## Installation

**Prérequis :** Node.js 16.11 ou plus, et une application Discord créée sur le [portail développeur](https://discord.com/developers/applications).

```bash
git clone https://github.com/medazero01-art/thechillcornerbot.git
cd thechillcornerbot
npm install
```

Créer un fichier `.env` à la racine :

```env
BOT_TOKEN=jeton_du_bot
CLIENT_ID=identifiant_de_l_application
GALLERY_CHANNEL_ID=identifiant_du_salon_galerie
OPENWEATHER_API_KEY=cle_openweathermap   # facultatif, pour /météo
DEEPL_API_KEY=cle_deepl                  # facultatif, pour /translate
```

Enregistrer les commandes, puis démarrer le bot :

```bash
node deploy-commands.js
node src/index.js
```

## Auteur

**Ayoub Touat** · [@medazero01-art](https://github.com/medazero01-art)
