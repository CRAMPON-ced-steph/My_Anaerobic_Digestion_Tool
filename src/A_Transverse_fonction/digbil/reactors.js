// Bilans vapeur des réacteurs d'hydrolyse thermique — port de REACTEURS.bas et FonctionExelys.bas.
import { Tsat_p, psat_T, hV_p, hV_T, hL_T } from '../steam_table3.js';

const cpBoue = () => 4.18; // kJ/kg/K — cpBOUE() du VBA renvoie la valeur constante 4,18

/** Masse volumique de boue (kg/m3) — RhoBoueHydro. concMS en g/L, concMVMS = MV/MS. */
export function rhoBoue(concMS, concMVMS, T) {
  const rhoSolide = 950 * concMVMS + 2600 * (1 - concMVMS);
  return (concMS / 1000 + (1 - (concMS / 1000 / rhoSolide) * 1000)) * 1000 * (-0.0026 * T ** 2 - 0.1737 * T + 1002.1) / 1000;
}

/**
 * BioThelys (réacteurs batch) — BilanReacteurBioThelys.
 * Retourne les bilans par cycle et journaliers.
 */
export function bilanBioThelys(p) {
  const {
    VolBoueFraiche, ConcMS_h, ConcMV_h, Tboueinit, Tbouefinal, Tvapeur, pertes,
    section, VolumeFondGRC, DiamInt, tauxremplissage, Minute_VapeurFlash, Minute_VapeurVive,
    NbReacteur, NbLigne, PressionBacTampon, DureeCycle, talon, depressurisation, minutesCycleRef,
  } = p;

  const Volume_Boue_Fraiche = VolBoueFraiche;
  let Hauteur_Boue_Fin_Remplissage = Volume_Boue_Fraiche / section;

  let masse_talon_boue = 0;
  let Masse_vapeur_Flash = 0;
  let ro_talon_boue = 0;
  let ConcMS_hydrolyser = 0;
  let ConcMS_hydrolyser_apFlash = 0;
  let Pmoyenne = 0;
  let HspecVF = 0;
  let taux = 0;
  let Tvap_flash = 0;
  let Masse_vapeur_vive = 0;
  let masse_totale = 0;
  let VolumeFinVapeurVive = 0;
  let RatioH_D = 0;
  let VolTotReacteur = 0;
  let Pmin_inj_vap = 0;

  const flashProfile = (Pinit) => {
    // Dépressurisation en 4 paliers pendant Minute_VapeurFlash
    const dt = Minute_VapeurFlash / 4;
    const PertePression = (Pinit - Pmin_inj_vap) / Minute_VapeurFlash;
    const P = [Pinit];
    for (let i = 1; i < 5; i += 1) P.push(P[i - 1] - dt * PertePression);
    Pmoyenne = P.reduce((a, b) => a + b, 0) / 5;
    HspecVF = hV_p(Pmoyenne);
  };

  for (let w = 1; w <= 3; w += 1) {
    const Ro = rhoBoue(ConcMS_h, ConcMV_h, Tboueinit);
    const Masse_Boue_Fraiche = Volume_Boue_Fraiche * Ro;
    const Hboueinit = (Masse_Boue_Fraiche * cpBoue() * Tboueinit) / 3600;
    const Hbouefinal = (Masse_Boue_Fraiche * cpBoue() * Tbouefinal) / 3600;

    let HtalonBoue_i = 0;
    let HtalonBoue_f = 0;
    if (w === 1) {
      masse_talon_boue = 0;
      Masse_vapeur_Flash = 0;
      Pmin_inj_vap = 1 + (Hauteur_Boue_Fin_Remplissage * Ro) / 10.2 / 1000 + 0.5 + PressionBacTampon;
      HspecVF = hV_p(Pmin_inj_vap);
    } else {
      const TtalonBoue = depressurisation ? Tvap_flash : 99.88;
      HtalonBoue_i = (masse_talon_boue * cpBoue() * TtalonBoue) / 3600;
      HtalonBoue_f = (masse_talon_boue * cpBoue() * Tbouefinal) / 3600;
      Pmin_inj_vap = 1 + (Hauteur_Boue_Fin_Remplissage * Ro) / 10.2 / 1000 + 0.5 + PressionBacTampon;
      HspecVF = hV_p(Pmoyenne);
    }
    const HVapeurFlash = (Masse_vapeur_Flash * HspecVF) / 3600;
    const hvap_Tvap = hV_T(Tvapeur);

    const Eboue_i_f = (Hbouefinal - Hboueinit) + (HtalonBoue_f - HtalonBoue_i)
      + (Masse_vapeur_Flash * cpBoue() * Tbouefinal) / 3600
      - (Masse_vapeur_Flash * HspecVF * (1 - pertes)) / 3600;
    const Evap_i_f = ((1 - pertes) * hvap_Tvap - cpBoue() * Tbouefinal) / 3600;
    Masse_vapeur_vive = Eboue_i_f / Evap_i_f; // kg par cycle
    masse_totale = Masse_Boue_Fraiche + Masse_vapeur_vive + masse_talon_boue + Masse_vapeur_Flash;
    const Hpertes = (pertes * Masse_vapeur_vive * hvap_Tvap) / 3600;
    const Hvapeurvive = (Masse_vapeur_vive * hvap_Tvap) / 3600;
    const Htotale = Hboueinit + HtalonBoue_i + HVapeurFlash - Hpertes + Hvapeurvive;

    Tvap_flash = Tsat_p(Pmin_inj_vap);
    const hlat_var = (hV_T(Tvap_flash) - hL_T(Tvap_flash)) / 3600;

    if (w === 1) {
      const Trevap = Htotale / masse_totale;
      const Trevap2 = (masse_totale * cpBoue() * Tvap_flash) / 3600 / masse_totale;
      taux = (Trevap - Trevap2) / hlat_var;
      ConcMS_hydrolyser = ((Masse_Boue_Fraiche / Ro) * ConcMS_h) / (Masse_vapeur_vive + Masse_vapeur_Flash + (Masse_Boue_Fraiche / Ro) * 1000) * 1000;
      Masse_vapeur_Flash = taux * masse_totale;
      ConcMS_hydrolyser_apFlash = ((Masse_Boue_Fraiche / Ro) * ConcMS_h) / (Masse_vapeur_vive + (Masse_Boue_Fraiche / Ro) * 1000 - Masse_vapeur_Flash) * 1000;
      ro_talon_boue = rhoBoue(ConcMS_hydrolyser_apFlash, ConcMV_h, Tvap_flash);
    } else {
      Masse_vapeur_Flash = taux * masse_totale;
      const num = (Masse_Boue_Fraiche / Ro) * ConcMS_h + (masse_talon_boue * ConcMS_hydrolyser_apFlash) / ro_talon_boue;
      ConcMS_hydrolyser = num / (Masse_vapeur_vive / 1000 + Masse_vapeur_Flash / 1000 + Masse_Boue_Fraiche / Ro + masse_talon_boue / ro_talon_boue);
      ConcMS_hydrolyser_apFlash = num / (Masse_vapeur_vive / 1000 + Masse_vapeur_Flash / 1000 + Masse_Boue_Fraiche / Ro + masse_talon_boue / ro_talon_boue - Masse_vapeur_Flash / 1000);
      ro_talon_boue = rhoBoue(ConcMS_hydrolyser_apFlash, ConcMV_h, Tvap_flash);
    }
    const Ro_boue_TboueFinal = rhoBoue(ConcMS_hydrolyser, ConcMV_h, Tbouefinal);
    VolumeFinVapeurVive = masse_totale / Ro_boue_TboueFinal;
    if (w >= 2) Hauteur_Boue_Fin_Remplissage = (Volume_Boue_Fraiche + masse_talon_boue / ro_talon_boue) / section;
    RatioH_D = ((VolumeFinVapeurVive / tauxremplissage / DiamInt) * 1000) / section;
    VolTotReacteur = VolumeFinVapeurVive / tauxremplissage + 2 * VolumeFondGRC;
    masse_talon_boue = ro_talon_boue * VolTotReacteur * talon;
    flashProfile(psat_T(Tbouefinal));
  }

  const Nb_cycle_par_jour = ((DureeCycle * 60) / minutesCycleRef) * NbLigne * NbReacteur;
  return {
    Masse_vapeur_vive_kg_cycle: Masse_vapeur_vive,
    Masse_vapeur_t_j: (Masse_vapeur_vive * Nb_cycle_par_jour) / 1000,
    Q_design_chaudiere_kg_h: (Masse_vapeur_vive * 60) / Minute_VapeurVive,
    Nb_cycle_par_jour,
    ConcMS_apres_flash: ConcMS_hydrolyser_apFlash,
    ConcMS_reacteur: ConcMS_hydrolyser,
    Ratio_H_D: RatioH_D,
    Volume_total_reacteur_m3: VolTotReacteur,
    Volume_boue_fraiche_m3: Volume_Boue_Fraiche,
    Masse_talon_kg: masse_talon_boue,
    Masse_vapeur_flash_kg: Masse_vapeur_Flash,
    Pression_flash_moyenne_bar: Pmoyenne,
    Tvap_flash_C: Tvap_flash,
  };
}

/**
 * Dimensionnement automatique BioThelys (mode « novice » du VBA) : ajuste le diamètre
 * et le nombre de réacteurs pour viser H/D ∈ [5 ; 6].
 */
export function biothelysGeometry(DiamInt, HbordDroit = 50) {
  const section = (Math.PI * (DiamInt / 1000) ** 2) / 4;
  const VolumeFondGRC = 0.1 * (DiamInt / 1000) ** 3 + section * (HbordDroit / 1000);
  return { section, VolumeFondGRC };
}

/** Appel complet BioThelys depuis les paramètres « utilisateur ». */
export function runBioThelys(state, prm) {
  const tauxremplissage = 0.7;
  const HbordDroit = 50;
  const phases = prm.phases; // minutes [remplissage, flash donneur, vapeur vive, réaction, flash receveur, vidange, attente]
  const TempsTot = phases.reduce((a, b) => a + b, 0);
  const PressionBacTampon = prm.depressurisation ? 0.95 : 0.2;
  const ConcMS_h = state.V ? state.MS / state.V : 0;
  const ConcMV_h = state.MS ? state.MV / state.MS : 0;

  const compute = (DiamInt, NbReacteur) => {
    const { section, VolumeFondGRC } = biothelysGeometry(DiamInt, HbordDroit);
    const VolBoueFraiche = (state.V / prm.DureeCycle / NbReacteur / prm.NbLigne / 60) * TempsTot;
    return bilanBioThelys({
      VolBoueFraiche, ConcMS_h, ConcMV_h,
      Tboueinit: prm.TboueInit, Tbouefinal: prm.TboueFinal, Tvapeur: prm.Tvapeur, pertes: prm.pertes,
      section, VolumeFondGRC, DiamInt, tauxremplissage,
      Minute_VapeurFlash: phases[1], Minute_VapeurVive: phases[2],
      NbReacteur, NbLigne: prm.NbLigne, PressionBacTampon, DureeCycle: prm.DureeCycle,
      talon: prm.talon, depressurisation: prm.depressurisation, minutesCycleRef: TempsTot,
    });
  };

  let DiamInt = prm.DiamInt;
  let NbReacteur = prm.NbReacteur;
  let res = compute(DiamInt, NbReacteur);
  if (prm.autoSize) {
    DiamInt = 1600; NbReacteur = 1;
    res = compute(DiamInt, NbReacteur);
    for (let i = 0; i < 200 && (res.Ratio_H_D < 5 || res.Ratio_H_D > 6); i += 1) {
      const before = `${DiamInt}/${NbReacteur}`;
      if (res.Ratio_H_D < 5.5) DiamInt -= 50;
      if (res.Ratio_H_D > 5.5 && DiamInt > 1500) NbReacteur += 1;
      if (DiamInt < 400 || before === `${DiamInt}/${NbReacteur}`) break; // plus de levier de dimensionnement
      res = compute(DiamInt, NbReacteur);
    }
  }
  return { ...res, DiamInt, NbReacteur, TempsTot };
}

/** Exelys (réacteur tubulaire) — BilanReacteurExelys + dimensionnement. */
export function runExelys(state, prm) {
  const ConcMS_h = state.V ? state.MS / state.V : 0;
  const ConcMV_h = state.MS ? state.MV / state.MS : 0;
  const Tvapeur = Tsat_p(prm.PressionVap);
  const rhoIn = rhoBoue(ConcMS_h, ConcMV_h, prm.TboueInit);
  const Hvap = hV_T(Tvapeur);
  const cp = cpBoue();
  const vapeur_kg_j = (state.V * rhoIn * cp * (prm.TboueFinal - prm.TboueInit)) / (Hvap - cp * prm.TboueFinal - Hvap * prm.pertes);
  const Masse_vapeur_t_j = vapeur_kg_j / 1000;

  let DiamInt = prm.DiamInt;
  let NbReacteur = prm.NbReacteur;
  const vitesse = (d, n) => (state.V / prm.DureeCycle / n / 3600 / (((Math.PI * (d / 1000) ** 2) / 4 * prm.Longueur) / prm.Longueur)) * 1000;
  if (prm.autoSize) {
    DiamInt = 100; NbReacteur = 1;
    let v = vitesse(DiamInt, NbReacteur);
    while (v > 6 && DiamInt <= 450) {
      DiamInt += 50;
      v = vitesse(DiamInt, NbReacteur);
      if (v > 6 && DiamInt >= 450) { NbReacteur += 1; DiamInt = 100; v = vitesse(DiamInt, NbReacteur); }
      if (NbReacteur > 50) break;
    }
  }
  const volReacteur = (Math.PI * (DiamInt / 1000) ** 2) / 4 * prm.Longueur; // m3 par réacteur
  const vFluide = vitesse(DiamInt, NbReacteur); // mm/s
  const debitParReacteur_m3_h = state.V / prm.DureeCycle / NbReacteur;
  const tpsSejour_min = debitParReacteur_m3_h ? (volReacteur / debitParReacteur_m3_h) * 60 : 0;
  return {
    Masse_vapeur_t_j,
    Q_design_chaudiere_t_h: Masse_vapeur_t_j / prm.DureeCycle,
    Tvapeur,
    DiamInt, NbReacteur,
    Volume_reacteur_m3: volReacteur,
    Vitesse_fluide_mm_s: vFluide,
    Temps_sejour_min: tpsSejour_min,
    ConcMS_entree: ConcMS_h,
    ConcMS_sortie: state.MS / (state.V + Masse_vapeur_t_j),
  };
}
