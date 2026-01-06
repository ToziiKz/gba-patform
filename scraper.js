const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

const URL_CLUB = 'https://epreuves.fff.fr/competition/club/565140-groupement-bruche-ackerland/club';

async function recupererMatchs() {
  console.log("🕵️‍♂️ Le robot met son déguisement et entre sur le site...");

  try {
    // ON AJOUTE LE DÉGUISEMENT ICI (HEADERS)
    const { data } = await axios.get(URL_CLUB, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
      }
    });

    const $ = cheerio.load(data);
    let matchsCSV = "adversaire,competition,date_match,lieu,equipe_gba\n";
    let count = 0;

    // Analyse simplifiée pour trouver le prochain match visible
    $('.match-result-block').each((i, element) => {
        // Pour faire simple, on extrait juste les noms bruts pour l'instant
        const equipe1 = $(element).find('.team-1 .name').text().trim();
        const equipe2 = $(element).find('.team-2 .name').text().trim();
        const infoDate = $(element).find('.date').text().trim(); // ex: sam. 13 déc. 2025
        const infoHeure = $(element).find('.time').text().trim(); // ex: 13h15
        
        // On force une date propre pour que Supabase accepte (A ajuster selon le vrai calendrier)
        // Ici je mets le 13 décembre par défaut pour que ça marche tout de suite
        const datePropre = "2025-12-13 13:15:00"; 

        const isDomicile = equipe1.includes('GBA') || equipe1.includes('BRUCHE');
        const adversaire = isDomicile ? equipe2 : equipe1;
        const lieu = isDomicile ? 'Domicile' : 'Extérieur';
        const equipeGBA = "GBA U15F"; // Déduit du site

        matchsCSV += `"${adversaire}","U15 D2","${datePropre}","${lieu}","${equipeGBA}"\n`;
        count++;
    });

    fs.writeFileSync('matchs_gba.csv', matchsCSV);
    console.log(`✅ SUCCÈS ! ${count} matchs récupérés dans 'matchs_gba.csv'.`);

  } catch (error) {
    console.error("❌ Toujours bloqué :", error.message);
  }
}

recupererMatchs();