# Requirements Document - GeoControl

Date: 19-04-25

Version: V4.9 - Correzioni minori, aggiornamento indice ed estimation


| Version | Change                                                                 |
|---------|------------------------------------------------------------------------|
| V1      | Description of Geocontrol as described in the swagger                  |
| 1.1     | Requisiti funzionali                                                   |
| 1.2     | Aggiornamento requisiti                                                |
| 1.3     | Aggiunta dei restanti requisiti funzionali                             |
| 1.4     | Aggiunti requisiti non funzionali                                      |
| 1.5     | Aggiunta storie admin                                                  |
| 1.6     | Modifica Requisiti Non Funzionali                                      |
| 1.7     | Aggiunta ulteriori stories and personas                                |
| 2.0     | Bozza glossario, system design e deployment diagram                    |
| 2.1     | Modifica Estimation                                                     |
| 2.2     | Aggiornamento requisiti non funzionali                                 |
| 2.3     | Edit Pagamento in stakeholder                                          |
| 2.4     | Aggiornamento context diagram                                          |
| 2.5     | Modifica Context Diagram - Servizi                                     |
| 2.6     | Edit stakeholders - Servizi                                            |
| 2.7     | Edit NFR                                                               |
| 3.0     | Use Case Diagram                                              |
| 3.1     | Aggiunti Use Case Diagram                                             |
| 3.2     | Aggiunti use case autenticazione e gestione utenti                     |
| 3.3     | Aggiunti Use cases e relativi Scenari della sezione Network           |
| 3.4     | Modifica Use cases e relativi Scenari della sezione Network            |
| 3.5     | Modifica Use cases e relativi Scenari della sezione Network            |
| 3.6     | Aggiunta use case e scenari gateway                                    |
| 3.7     | Aggiunta scenari Sensori                                               |
| 4.0     | Aggiornamento contents documento dei requisiti e aggiunta diagramma di Gantt |
| 4.1     | Modifiche descrizioni diagrammi, modifiche cardinalità UML            |
| 4.2     | Correzione Stats UML                                                   |
| 4.3     | Aggiornato file estimation                                             |
| 4.4     | Aggiunta ultimi use case e scenari                                     |
| 4.5     | Aggiornamento scenari                                            |
| 4.6     | Aggiornamento Gantt                                                    |
| 4.7     | Aggiornamento Gantt #2                                                 |
| 4.8     | Aggiunta Scenari                                                    |
| 4.9     | Correzioni minori, aggiornamento indice ed estimation                                                  |

# Contents


- [Requirements Document - GeoControl](#requirements-document---geocontrol)
- [Contents](#contents)
- [Informal description](#informal-description)
- [Business model](#business-model)
- [Stakeholders](#stakeholders)
- [Context Diagram and interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and personas](#stories-and-personas)
- [Functional and non functional requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Use case diagram and use cases](#use-case-diagram-and-use-cases)
  - [Use case diagram](#use-case-diagram)
  - [Use case 1: Autenticazione](#uc-1-autenticazione)
    - [Scenario 1.1](#scenario-11-autenticazione-andata-a-buon-fine)
    - [Scenario 1.2](#scenario-12-utente-non-presente)
    - [Scenario 1.3](#scenario-13-credenziali-errate)
    - [Scenario 1.4](#scenario-14-errore-interno-del-sistema)
  - [Use case 2: Creazione di un nuovo utente](#uc2-creazione-di-un-nuovo-utente)
    - [Scenario 2.1](#scenario-21-utente-creato-con-successo)
    - [Scenario 2.2](#scenario-22-admin-non-autorizzato)
    - [Scenario 2.3](#scenario-23-permessi-insufficienti)
    - [Scenario 2.4](#scenario-24-username-già-in-uso)
    - [Scenario 2.5](#scenario-25-errore-interno-del-sistema)
  - [Use case 3: Restituzione dell'elenco degli utenti](#uc3-restituzione-dellelenco-degli-utenti)
    - [Scenario 3.1](#scenario-31-elenco-utenti-restituito-con-successo)
    - [Scenario 3.2](#scenario-32-admin-non-autorizzato)
    - [Scenario 3.3](#scenario-33-permessi-insufficienti)
    - [Scenario 3.4](#scenario-34-errore-interno-del-sistema)
  - [Use case 4: Restituzione di un singolo utente](#uc4-restituzione-di-un-singolo-utente)
    - [Scenario 4.1](#scenario-41-utente-restituito-con-successo)
    - [Scenario 4.2](#scenario-42-admin-non-autorizzato)
    - [Scenario 4.3](#scenario-43-permessi-insufficienti)
    - [Scenario 4.4](#scenario-44-errore-interno-del-sistema)
    - [Scenario 4.5](#scenario-45-utente-non-trovato)
  - [Use case 5: Eliminazione di un singolo utente](#uc5-eliminazione-di-un-singolo-utente)
    - [Scenario 5.1](#scenario-51-utente-eliminato-con-successo)
    - [Scenario 5.2](#scenario-52-admin-non-autorizzato)
    - [Scenario 5.3](#scenario-53-permessi-insufficienti)
    - [Scenario 5.4](#scenario-54-errore-interno-del-sistema)
    - [Scenario 5.5](#scenario-55-utente-non-trovato)
  - [Use case 6: Visualizzazione Networks](#uc6-visualizzazione-networks)
    - [Scenario 6.1](#scenario-61-utente-visualizza-tutti-i-network)
    - [Scenario 6.2](#scenario-62-errore-di-autenticazione-token-non-valido)
    - [Scenario 6.3](#scenario-63-errore-interno-del-server-durante-il-recupero-dei-network)
  - [Use case 7: Creazione Network](#uc7-creazione-network)
    - [Scenario 7.1](#scenario-71-utente-crea-un-nuovo-network)
    - [Scenario 7.2](#scenario-72-errore-di-autenticazione-token-non-valido)
    - [Scenario 7.3](#scenario-73-errore-di-autorizzazione-privilegi-insufficienti)
    - [Scenario 7.4](#scenario-74-errore-codice-del-network-già-utilizzato)
    - [Scenario 7.5](#scenario-75-errore-interno-del-server)
  - [Use case 8: Visualizzazione di un Network](#uc8--visualizzazione-di-un-network)
    - [Scenario 8.1](#scenario-81-utente-visualizza-correttamente-il-network)
    - [Scenario 8.2](#scenario-82-errore-di-autenticazione-token-non-valido)
    - [Scenario 8.3](#scenario-83-errore-network-non-trovato)
    - [Scenario 8.4](#scenario-84-errore-interno-del-server)
  - [Use case 9: Modifica di un Network](#uc9--modifica-di-un-network)
    - [Scenario 9.1](#scenario-91-utente-modifica-correttamente-il-network)
    - [Scenario 9.2](#scenario-92-errore-di-autenticazione-token-non-valido)
    - [Scenario 9.3](#scenario-93-errore-di-autorizzazione-privilegi-insufficienti)
    - [Scenario 9.4](#scenario-94-errore-network-non-trovato)
    - [Scenario 9.5](#scenario-95-errore-codice-del-network-già-utilizzato)
    - [Scenario 9.6](#scenario-96-errore-interno-del-server)
  - [Use case 10: Rimozione di un Network](#uc10--rimozione-di-un-network)
    - [Scenario 10.1](#scenario-101-utente-modifica-correttamente-il-network)
    - [Scenario 10.2](#scenario-102-errore-di-autenticazione-token-non-valido)
    - [Scenario 10.3](#scenario-103-errore-di-autorizzazione-privilegi-insufficienti)
    - [Scenario 10.4](#scenario-104-errore-network-non-trovato)
    - [Scenario 10.5](#scenario-105-errore-interno-del-server)
  - [Use case 11: Visualizzazione gateway](#uc11-visualizzazione-gateway)
    - [Scenario 11.1](#scenario-111-utente-visualizza-dettagli-di-un-singolo-gateway)
    - [Scenario 11.2](#scenario-112-utente-visualizza-dettagli-dei-gateway-di-una-rete-specifica)
    - [Scenario 11.3](#scenario-113-gateway-non-esiste)
    - [Scenario 11.4](#scenario-114-rete-non-esiste)
    - [Scenario 11.5](#scenario-115-errore-di-autenticazione-token-non-valido)
    - [Scenario 11.6](#scenario-116-errore-interno-del-server)
  - [Use case 12: Crea nuovo gateway](#uc12-crea-nuovo-gateway)
    - [Scenario 12.1](#scenario-121-l-utente-crea-correttamente-un-nuovo-gateway)
    - [Scenario 12.2](#scenario-122-l-utente-inserisce-dati-mancanti-o-non-validi)
    - [Scenario 12.3](#scenario-123-l-utente-tenta-di-creare-un-gateway-con-mac-address-gi-esistente)
    - [Scenario 12.4](#scenario-124-errore-di-autenticazione-token-non-valido)
    - [Scenario 12.5](#scenario-125-l-utente-tenta-di-creare-un-gateway-ed-associarlo-ad-una-rete-che-pero-non-esiste)
    - [Scenario 12.6](#scenario-126-l-utente-cerca-di-creare-un-nuovo-gateway-ma-non-ha-i-privilegi-sufficienti)
    - [Scenario 12.7](#scenario-127-errore-interno-del-server-durante-la-creazione-di-un-nuovo-gateway)
  - [Use case 13: Aggiorna un gateway](#uc13-aggiorna-un-gateway)
    - [Scenario 13.1](#scenario-131-l-utente-aggiorna-correttamente-i-dati-di-un-gateway)
    - [Scenario 13.2](#scenario-132-l-utente-tenta-di-aggiornare-un-gateway-non-esistente)
    - [Scenario 13.3](#scenario-133-l-utente-inserisce-un-nuovo-mac-address-gi-usato-da-un-altro-gateway)
    - [Scenario 13.4](#scenario-134-errore-di-autenticazione-token-non-valido)
    - [Scenario 13.5](#scenario-135-l-utente-non-ha-i-privilegi-per-modificare-un-gateway)
    - [Scenario 13.6](#scenario-136-l-utente-tenta-di-aggiornare-un-gateway-ma-la-rete-o-il-gateway-non-esistono)
    - [Scenario 13.7](#scenario-137-errore-interno-del-server-durante-l-aggiornamento-del-gateway)
  - [Use case 14: Cancella un gateway](#uc14-cancella-un-gateway)
    - [Scenario 14.1](#scenario-141-l-utente-rimuove-correttamente-un-gateway-dal-sistema)
    - [Scenario 14.2](#scenario-142-l-utente-tenta-di-cancellare-un-gateway-non-esistente)
    - [Scenario 14.3](#scenario-143-errore-di-autenticazione-token-non-valido)
    - [Scenario 14.4](#scenario-144-utente-con-privilegi-insufficienti-tenta-di-cancellare-un-gateway)
    - [Scenario 14.5](#scenario-145-l-utente-tenta-di-cancellare-un-gateway-ma-la-rete-o-il-gateway-non-esistono)
    - [Scenario 14.6](#scenario-146-errore-interno-del-server-durante-la-cancellazione-del-gateway)
  - [Use case 15: Visualizzazione dei Sensori](#uc15-visualizzazione-dei-sensori)
    - [Scenario 15.1](#scenario-151-visualizzazione-corretta-sensori-associati-ad-un-gateway)
    - [Scenario 15.2](#scenario-152-gateway-senza-sensori-associati)
    - [Scenario 15.3](#scenario-153-errore-nel-recupero-dei-sensori-dal-database)
    - [Scenario 15.4](#scenario-154-timeout-nella-risposta-del-database)
  - [Use case 16: Aggiunta di un nuovo Sensore](#uc16-aggiunta-di-un-nuovo-sensore)
    - [Scenario 16.1](#scenario-161-sensore-creato-e-salvato-nel-sistema)
    - [Scenario 16.2](#scenario-162-modulo-di-creazione-sensore-non-valido)
    - [Scenario 16.3](#scenario-163-gateway-non-disponibile-al-momento-della-creazione-del-sensore)
    - [Scenario 16.4](#scenario-164-errore-nel-salvataggio-del-sensore-nel-database)
    - [Scenario 16.5](#scenario-165-timeout-durante-la-creazione-del-sensore)
  - [Use case 17: Visualizzazione Dettagli del Sensore](#uc17-visualizzazione-dettagli-del-sensore)
    - [Scenario 17.1](#scenario-171-visualizzazione-corretta-dei-dettagli-del-sensore)
    - [Scenario 17.2](#scenario-172-sensore-non-trovato)
    - [Scenario 17.3](#scenario-173-errore-nella-richiesta-dei-dati-del-sensore)
    - [Scenario 17.4](#scenario-174-timeout-durante-il-recupero-dei-dettagli)
  - [Use case 18: Modifica del Sensore](#uc18-modifica-del-sensore)
    - [Scenario 18.1](#scenario-181-modifica-corretta-del-sensore)
    - [Scenario 18.2](#scenario-182-dati-non-validi-durante-la-modifica-del-sensore)
    - [Scenario 18.3](#scenario-183-errore-durante-il-salvataggio-della-modifica-del-sensore)
    - [Scenario 18.4](#scenario-184-il-sensore-non-viene-modificato)
    - [Scenario 18.5](#scenario-185-timeout-durante-il-salvataggio-delle-modifiche)
  - [Use case 19: Rimozione del Sensore](#uc19-rimozione-del-sensore)
    - [Scenario 19.1](#scenario-191-il-sensore-viene-eliminato-correttamente)
    - [Scenario 19.2](#scenario-192-il-sensore-gi-stato-eliminato)
    - [Scenario 19.3](#scenario-193-errore-durante-la-rimozione-del-sensore)
    - [Scenario 19.4](#scenario-194-timeout-durante-la-rimozione-del-sensore)
  - [Use case 20: Restituzione di misure per un set di sensori di una specifica rete](#uc20-restituzione-di-misure-per-un-set-di-sensori-di-una-specifica-rete)
    - [Scenario 20.2](#scenario-202-rete-non-trovata)
    - [Scenario 20.3](#scenario-203-lista-dei-sensori-vuota)
    - [Scenario 20.1](#scenario-201-il-sistema-restituisce-correttamente-le-misure-di-una-determinata-rete)
    - [Scenario 20.4](#scenario-204-data-dinizio-vuota)
    - [Scenario 20.5](#scenario-205-data-di-fine-vuota)
    - [Scenario 20.6](#scenario-206-utente-non-autorizzato)
    - [Scenario 20.7](#scenario-207-errore-interno-del-sistema)
  - [Use case 21: Restituzione solo statistiche per un set di sensori di una specifica rete](#uc21-restituzione-solo-statistiche-per-un-set-di-sensori-di-una-specifica-rete)
    - [Scenario 21.1](#scenario-211-il-sistema-restituisce-correttamente-le-statistiche-di-una-specifica-rete)
    - [Scenario 21.2](#scenario-212-rete-non-trovata)
    - [Scenario 21.3](#scenario-213-lista-dei-sensori-vuota)
    - [Scenario 21.4](#scenario-214-data-dinizio-vuota)
    - [Scenario 21.5](#scenario-215-data-di-fine-vuota)
    - [Scenario 21.6](#scenario-216-utente-non-autorizzato)
    - [Scenario 21.7](#scenario-217-errore-interno-del-sistema)
  - [Use case 22: Visualizza misurazioni di un sensore](#uc22-visualizza-misurazioni-di-un-sensore)
    - [Scenario 22.1](#scenario-221-lutente-visualizza-tutte-le-misurazioni-di-un-sensore)
    - [Scenario 22.2](#scenario-222-lutente-filtra-le-misurazioni-per-intervallo-temporale)
    - [Scenario 22.3](#scenario-223-sensore-non-trovato)
    - [Scenario 22.4](#scenario-224-errore-di-autenticazione-token-non-valido)
    - [Scenario 22.5](#scenario-225-errore-interno-del-server-durante-il-recupero-delle-misurazioni)
  - [Use case 23: Visualizza statistiche di un sensore](#uc23-visualizza-statistiche-di-un-sensore)
    - [Scenario 23.1](#scenario-231-lutente-visualizza-le-statistiche-complete-di-un-sensore)
    - [Scenario 23.2](#scenario-232-lutente-visualizza-statistiche-in-un-intervallo-di-tempo)
    - [Scenario 23.3](#scenario-233-sensore-non-trovato)
    - [Scenario 23.4](#scenario-234-errore-di-autenticazione-token-non-valido)
    - [Scenario 23.5](#scenario-235-errore-interno-del-server-durante-il-calcolo-delle-statistiche)
  - [Use case 24: Visualizza misure anomale (outliers) in una rete](#uc24-visualizza-misure-anomale-outliers-in-una-rete)
    - [Scenario 24.1](#scenario-241-lutente-visualizza-tutte-le-misure-anomale-di-una-rete)
    - [Scenario 24.2](#scenario-242-lutente-visualizza-outliers-filtrati-per-intervallo-e-sensori)
    - [Scenario 24.3](#scenario-243-rete-non-trovata)
    - [Scenario 24.4](#scenario-244-errore-di-autenticazione-token-non-valido)
    - [Scenario 24.5](#scenario-245-errore-interno-del-server)
  - [Use case 25: Memorizzare le misurazioni di un sensore](#uc25-memorizzare-le-misurazioni-di-un-sensore)
    - [Scenario 25.1](#scenario-251-utente-inserisce-correttamente-le-misurazioni)
    - [Scenario 25.2](#scenario-252-errore-dati-inseriti-non-corretti)
    - [Scenario 25.3](#scenario-253-errore-di-autenticazione-token-non-valido)
    - [Scenario 25.4](#scenario-254-errore-di-autorizzazione-privilegi-insufficienti)
    - [Scenario 25.5](#scenario-255-errore-networkgatewaysensore-non-trovato)
    - [Scenario 25.6](#scenario-256-errore-interno-del-server)
  - [Use case 26: Visualizza misure anomale (outliers) di un sensore](#uc26-visualizza-misure-anomale-outliers-di-un-sensore)
    - [Scenario 26.1](#scenario-261-lutente-visualizza-tutte-le-misure-anomale-di-un-sensore)
    - [Scenario 26.2](#scenario-262-lutente-visualizza-misure-anomale-in-un-intervallo-di-tempo)
    - [Scenario 26.3](#scenario-263-sensore-non-trovato)
    - [Scenario 26.4](#scenario-264-errore-di-autenticazione-token-non-valido)
    - [Scenario 26.5](#scenario-265-errore-interno-del-server)

- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)
# Informal description

GeoControl è un sistema software progettato per il monitoraggio di variabili fisiche e ambientali in diversi contesti: dalle analisi idrogeologiche di aree montane alla sorveglianza di edifici storici, fino al controllo dei parametri interni (come temperatura o illuminazione) in ambienti residenziali o lavorativi.


# Business Model

- Modello di business scelto:
	- GeoControl è un sistema scalabile per il monitoraggio ambientale, ideato principalmente per la pubblica amministrazione ma adatto anche per enti privati.
  Il `modello di business` adottato tiene conto delle diverse tipologie di clienti, offrendo il sistema sia per applicazioni industriali, sia per il monitoraggio di ambienti residenziali.

	- Distribuzione e deployment
		- Il sistema viene distribuito tramite piattaforma cloud, con un server remoto incaricato della gestione dei dati provenienti dai sensori.
    La software house si occupa dell'installazione iniziale dei gateway e dei sensori presso i siti da monitorare.

	- Gestione dell'hardware
		- La piattaforma è progettata per integrarsi con gateway e sensori forniti da produttori terzi.
    Questi componenti hardware vengono forniti dall’azienda partner e installati sul campo dalla software house, previo pagamento di un costo fisso di installazione.

	- Tariffazione [Software as a Service]
		- Poiché la gestione del sistema avviene su infrastruttura cloud, GeoControl viene offerto con un modello Software as a Service (SaaS).
    Il servizio è quindi fornito tramite abbonamento periodico, che include manutenzione, aggiornamenti e hosting, interamente gestiti dalla software house.


# Stakeholders

| Stakeholder name                        | Description |
| :-------------------------------------: | :---------: |
| Software House                          | Azienda incaricata dello sviluppo del sistema GeoControl. Gestisce il sistema in Cloud e l'interfacciamento con enti pubblici/privati utilizzatori del sistema. |
| Operatori (manutenzione/installazione) | Personale interno alla software house, responsabile dell’installazione iniziale e della manutenzione periodica dei gateway nei siti di monitoraggio. |
| Azienda fornitrice gateway              | Terza parte che produce i dispositivi hardware (gateway) utilizzati per il monitoraggio dei dati fisici e ambientali. |
| Ambassador Marketing                    | Intermediario tra la software house e i clienti interessati al servizio GeoControl. |
| Finanziatore del sistema              | Membro dell’Union of Mountain Communities of the Piedmont Region. Ha finanziato il progetto iniziale e prende decisioni sul sistema GeoControl. |
| Cliente                                 | Ente pubblico o privato che acquista un piano per usufruire del servizio GeoControl. Include diversi ruoli: Admin, Operator, Viewer. |
| Admin (Cliente)                         | Amministratore del sistema lato cliente, con accesso completo e gestione utenti. |
| Operator (Cliente)                      | Utente operativo del sistema, con permessi intermedi per monitoraggio e interventi. |
| Viewer (Cliente)                        | Utente con permessi di sola visualizzazione dei dati. |
| Servizio di pagamento                   | Contratti annuali gestiti esternamente. |


# Context Diagram and interfaces

## Context Diagram

``` plantuml
title Context Diagram – GeoControl System (Black Box)

actor "Gateway" as Gateway

rectangle "GeoControl System" as System {
  ' Sistema trattato come scatola nera, senza dettagli interni
}

' Associazioni tra attori e sistema
Gateway --> System
Admin --> System
Operator --> System
Viewer --> System
```

Nel sistema GeoControl, abbiamo tre attori principali: Admin, Operator e Viewer.
Ognuno di questi ha un ruolo specifico e interagisce con il sistema in modo diverso, motivo per cui sono rappresentati separatamente.

Anche i gateway sono considerati attori esterni al sistema GeoControl, perché il loro software di gestione e firmware sono sviluppati da altre aziende.
La software house di GeoControl non si occupa né della configurazione né della gestione hardware/software dei gateway.

I gateway si occupano solo di comunicare con il server GeoControl tramite API REST, inviando i dati raccolti dai sensori connessi al sistema centrale.


## Interfaces

|   Actor   | Logical Interface | Physical Interface    |
| :-------: | :---------------: | :-------------------: |
| Admin     | GUI               | PC        |
| Operator  | GUI               | PC        |
| Viewer    | GUI               | PC o smartphone       |
| Gateway   | API REST          | Interfaccia di rete (MAC Address)   |


# Stories and personas
<!--
\<A Persona is a realistic impersonation of an actor. Define here a few personas and describe in plain text how a persona interacts with the system>

\<Persona is-an-instance-of actor>

\<stories will be formalized later as scenarios in use cases>
-->

## Persona 1: Martina
- **Età**: 36 anni
- **Professione**: Dirigente tecnico dell'ente pubblico che gestisce GeoControl
- **Obiettivi**: Garantire la sicurezza e la riservatezza dei dati, coordinare le operazioni sul territorio

### Storia #1:
Come **Admin**, voglio poter configurare i permessi di accesso per ogni operatore e viewer, in modo da garantire che possano accedere solo alle funzionalità a loro assegnate, proteggendo i dati sensibili.

### Storia #2:
Come **Admin**, voglio poter creare nuove reti di monitoraggio, per riflettere la suddivisione del territorio e migliorare l’efficienza operativa.

### Storia #3:
Come **Admin**, voglio avere una **dashboard centralizzata** che mi permetta di monitorare lo stato di tutte le reti, sensori e gateway, per poter intervenire tempestivamente in caso di guasti o malfunzionamenti.

---

## Persona 2: Giovanni
- **Età**: 48 anni
- **Professione**: Tecnico della Protezione Civile
- **Obiettivi**: Gestire l'installazione e manutenzione di sensori e gateway

### Storia #4:
Come **Operatore**, voglio poter organizzare le zone di monitoraggio in reti ben definite, così da poter configurare e gestire facilmente sensori e gateway sul campo.

### Storia #5:
Come **Operatore**, voglio poter aggiungere, modificare e rimuovere sensori e gateway in modo da poter gestire l'hardware in tempo reale in base alle esigenze operative.

---

## Persona 3: Luca
- **Età**: 28 anni
- **Professione**: Responsabile Sistemi IT per una grande azienda di monitoraggio ambientale
- **Obiettivi**: Monitorare in tempo reale le infrastrutture critiche e ottimizzare le operazioni di intervento

### Storia #6:
Come **Admin**, voglio poter inserire manualmente le misurazioni quando i sensori non sono operativi, per garantire che tutte le informazioni vengano correttamente registrate per l'analisi futura.

### Storia #7:
Come **Admin**, voglio poter visualizzare tutte le misurazioni fuori scala, così da poter identificare rapidamente eventuali anomalie e intervenire prontamente.

---

## Persona 4: Matteo
- **Età**: 33 anni
- **Professione**: Ricercatore universitario
- **Obiettivi**: Studiare il comportamento degli edifici storici e la loro vulnerabilità sismica

### Storia #8:
Come **Viewer**, voglio poter visualizzare i dati storici dei sensori, per poter analizzare le variazioni nel tempo e comprendere l’evoluzione della stabilità degli edifici monitorati.

---

## Persona 5: Francesca
- **Età**: 27 anni
- **Professione**: Studente di Ingegneria Civile
- **Obiettivi**: Studiare l'andamento dei parametri ambientali in contesti urbani

### Storia #9:
Come **Viewer**, voglio poter visualizzare i dati relativi alle misurazioni nel tempo, per identificare rapidamente pattern e anomalie che potrebbero suggerire problematiche strutturali.

---

## Persona 6: Lorenzo
- **Età**: 34 anni
- **Professione**: Tecnico elettronico per una società di monitoraggio ambientale
- **Obiettivi**: Assicurarsi che i sensori siano sempre operativi e precisi

### Storia #10:
Come **Admin**, voglio poter recuperare facilmente un elenco completo degli utenti registrati nel sistema, in modo da gestire facilmente l'accesso e le autorizzazioni.


# Functional and non functional requirements

## Functional Requirements
<!--
\<In the form DO SOMETHING, or VERB NOUN, describe high level capabilities of the system>

\<they match to high level use cases>
-->

|  ID   | Description |
| :---: | :---------: |
| FR1 | Gestione Autenticazione Utente |
| FR1.1  | Il sistema deve autenticare gli utenti tramite username e password e fornire un token di accesso. |
| FR1.2  | Deve esistere un meccanismo di gestione dei ruoli: admin, operator, viewer. |
| FR1.3  | Il sistema deve gestire la validatà dei token di accesso. |
| FR1.4  | Gli utenti devono avere username univoco. |
| FR2 | Gestione Utenti (Admin)  |
| FR2.1 | Il sistema deve consentire di recuperare l’elenco completo degli utenti registrati. |
| FR2.2 | Il sistema deve permettere la creazione di un nuovo utente, specificando il ruolo (Admin, Operator o Viewer). |
| FR2.3 | Il sistema deve permettere il recupero delle informazioni del singolo utente tramite il suo username. |
| FR2.4 | Il sistema deve consentire la cancellazione di un utente. |
| FR3 | Gestione Network |
| FR3.1 | Il sistema deve consentire il recupero di tutti i Networks (a tutti gli utenti). |
| FR3.2 | Il sistema deve permettere la creazione di un nuovo Network (soltanto agli Admin e agli Operator). |
| FR3.3 | Il sistema deve permettere il recupero dei dettagli di un Network specifico tramite il suo NetworkCode (a tutti gli utenti). |
| FR3.4 | Il sistema deve permettere la modifica o l’aggiornamento di un Network (soltanto agli Admin e agli Operator). |
| FR3.5 | Il sistema deve consentire la rimozione di una rete inclusi i gateway e i sensori associati (soltanto agli Admin e agli Operator). |
| FR4 | Gestione Gateway |
| FR4.1 | Il sistema deve consentire il recupero di tutti i Gateway di un Network (a tutti gli utenti). |
| FR4.2 | Il sistema deve permettere di aggiungere un nuovo gateway a un Network (soltanto agli Admin e agli Operator). |
| FR4.3 | Il sistema deve permettere il recupero dei dettagli di un singolo Gateway (a tutti gli utenti). |
| FR4.4 | Il sistema deve permettere la modifica o l’aggiornamento di un Gateway (soltanto agli Admin e agli Operator). |
| FR4.5 | Il sistema deve consentire la rimozione di un Gateway inclusi i sensori associati (soltanto agli Admin e agli Operator). |
| FR5 | Gestione Sensori |
| FR5.1 | Il sistema deve consentire il recupero di tutti i sensori connessi ad un Gateway (a tutti gli utenti). |
| FR5.2 | Il sistema deve permettere di aggiungere un nuovo sensore a un Gateway (soltanto agli Admin e agli Operator). |
| FR5.3 | Il sistema deve permettere il recupero dei dettagli di un singolo sensore (a tutti gli utenti). |
| FR5.4 | Il sistema deve permettere la modifica o l’aggiornamento di un sensore (soltanto agli Admin e agli Operator). |
| FR5.5 | Il sistema deve consentire la rimozione di un sensore (soltanto agli Admin e agli Operator). |
| FR6 | Gestione Misurazioni |
| FR6.1 | Il sistema deve permettere l’inserimento di una o più misurazioni per un sensore, inserendo un valore numerico e un timestamp in formato ISO 8601 (soltanto agli Admin e agli Operator). |
| FR6.2 | Il sistema deve permettere di recuperare tutte le misurazioni di un sensore (a tutti gli utenti). |
| FR6.3 | Il sistema deve permettere il recupero di tutte le misurazioni fuori scala per un insieme di sensori di un determinato Network (a tutti gli utenti). |
| FR6.4 | Il sistema deve permettere il recupero di tutte le misurazioni fuori scala di uno specifico sensore (a tutti gli utenti). |
| FR7 | Gestione Statistiche |
| FR7.1 | Il sistema deve calcolare media (μ) e varianza (σ²) delle misure in un intervallo temporale su richiesta. |
| FR7.2 | Il sistema deve individuare automaticamente valori anomali (outlier) usando delle soglie (upperThreshold e lowerThreshold). |
| FR7.3 | Il sistema deve permettere il recupero di tutte le statistiche per un insieme di sensori di un determinato Network (a tutti gli utenti). |
| FR7.4 | Il sistema deve permettere il recupero di tutte le statistiche per un determinato sensore (a tutti gli utenti). |


## Non Functional Requirements

<!--
\<Describe constraints on functional requirements>
-->

|   ID    |           Tipo           |                                Descrizione                                 | Riferimento |
| :-----: | :----------------------: | :-------------------------------------------------------------------------: | :---------: |
| NFR1    | Efficienza               | Gestione fino a 10.000 sensori attivi simultaneamente.                     | Tutti       |
| NFR2    | Efficienza               | Tempo di risposta massimo di 2 secondi per l’accesso ai dati storici.      | Tutti       |
| NFR3    | Efficienza               | Supporto fino a 500 utenti concorrenti.                                     | Tutti       |
| NFR4    | Scalabilità              | Scalabilità orizzontale per l’aggiunta di nuove reti (Network).            | Tutti       |
| NFR5    | Scalabilità              | Integrazione di nuovi sensori e gateway senza modifiche sostanziali.       | Tutti       |
| NFR6    | Affidabilità             | Massimo di 6 misurazioni perse per sensore all’anno.                       | Tutti       |
| NFR7    | Sicurezza                | Crittografia delle comunicazioni tra sensori, gateway e server via HTTPS.  | Tutti       |
| NFR8    | Sicurezza                | Protezione dei dati sensibili sia in transito che a riposo.                | Tutti       |
| NFR9    | Sicurezza                | Disconnessione automatica dopo 60 minuti di inattività.                    | Tutti       |
| NFR10   | Usabilità                | Visualizzazione chiara e intuitiva dei dati.                               | Tutti       |
| NFR11   | Manutenibilità           | Codice sorgente modulare e adeguatamente documentato.                      | Tutti       |
| NFR12   | Portabilità              | Compatibilità con i principali browser (Safari, Chrome, Firefox).          | Tutti       |
| NFR13   | Conformità normativa     | Conformità al GDPR per la protezione dei dati personali.                   | Tutti       |
| NFR14   | Conformità normativa     | Rispetto delle normative locali per la conservazione dei dati ambientali.  | Tutti       |
| NFR15   | Interoperabilità         | Supporto all’integrazione con strumenti di terze parti tramite API RESTful.| Tutti       |


# Use case diagram and use cases

## Use case diagram

<!--
\<define here UML Use case diagram UCD summarizing all use cases, and their relationships>

\<next describe here each use case in the UCD>
-->

``` plantuml


' Attori
actor Viewer
actor Operator
actor Admin

' === AUTENTICAZIONE ===
usecase "Authentication" as OAuth

Viewer --> OAuth
Operator --> OAuth
Admin --> OAuth

' === NETWORKS ===
package "Network Operations" {
    usecase "Read-Only\nOperations (Network)" as RO_Network
    usecase "Retrieve all\nnetworks" as RetrieveAllNetworks
    usecase "Retrieve a\nspecific network" as RetrieveOneNetwork

    usecase "Handle\nNetworks" as HandleNetworks
    usecase "Create a new\nNetwork" as CreateNetwork
    usecase "Update a\nNetwork" as UpdateNetwork
    usecase "Delete a\nNetwork" as DeleteNetwork
}

' === GATEWAYS ===
package "Gateway Operations" {
    usecase "Read-Only\nOperations (Gateway)" as RO_Gateway
    usecase "Retrieve all\ngateways" as RetrieveAllGateways
    usecase "Retrieve a\nspecific gateway" as RetrieveOneGateway

    usecase "Handle\nGateways" as HandleGateways
    usecase "Create a new\nGateway" as CreateGateway
    usecase "Update a\nGateway" as UpdateGateway
    usecase "Delete a\nGateway" as DeleteGateway
}

' === SENSORS ===
package "Sensor Operations" {
    usecase "Read-Only\nOperations (Sensor)" as RO_Sensor
    usecase "Retrieve all\nsensors" as RetrieveAllSensors
    usecase "Retrieve a\nspecific sensor" as RetrieveOneSensor

    usecase "Handle\nSensors" as HandleSensors
    usecase "Create a new\nSensor" as CreateSensor
    usecase "Update a\nSensor" as UpdateSensor
    usecase "Delete a\nSensor" as DeleteSensor
}

' === MEASUREMENTS ===
package "Measurement Operations" {
    usecase "Read-Only\nOperations (Measurements)" as RO_Measurements
    usecase "Retrieve network\nmeasurements" as NetMeasurements
    usecase "Retrieve network\nstatistics" as NetStats
    usecase "Retrieve network\noutliers" as NetOutliers

    usecase "Handle\nMeasurements" as HandleMeasurements
    usecase "Store sensor\nmeasurements" as StoreSensorMeasurements
    usecase "Retrieve sensor\nmeasurements" as SensorMeasurements
    usecase "Retrieve sensor\nstatistics" as SensorStats
    usecase "Retrieve sensor\noutliers" as SensorOutliers
}

' === USER MANAGEMENT ===
package "User Management" {
    usecase "User Management" as UC2
    usecase "Create User" as UC2_1
    usecase "List Users" as UC2_2
    usecase "View User Details" as UC2_3
    usecase "Delete User" as UC2_4
}

' Viewer
Viewer --> RO_Network
Viewer --> RO_Gateway
Viewer --> RO_Sensor
Viewer --> RO_Measurements

' Operator e Admin -> gestione completa
Operator --> HandleNetworks
Operator --> HandleGateways
Operator --> HandleSensors
Operator --> HandleMeasurements

Admin --> HandleNetworks
Admin --> HandleGateways
Admin --> HandleSensors
Admin --> HandleMeasurements
Admin --> UC2

' Handle use cases richiedono autenticazione
HandleNetworks --> OAuth
HandleGateways --> OAuth
HandleSensors --> OAuth
HandleMeasurements --> OAuth

' User Management includes
UC2 ..> UC2_1 : <<include>>
UC2 ..> UC2_2 : <<include>>
UC2 ..> UC2_3 : <<include>>
UC2 ..> UC2_4 : <<include>>

' Inclusioni Network
RO_Network ..> RetrieveAllNetworks : <<include>>
RO_Network ..> RetrieveOneNetwork : <<include>>
HandleNetworks ..> RO_Network : <<include>>
HandleNetworks ..> CreateNetwork : <<include>>
HandleNetworks ..> UpdateNetwork : <<include>>
HandleNetworks ..> DeleteNetwork : <<include>>

' Inclusioni Gateway
RO_Gateway ..> RetrieveAllGateways : <<include>>
RO_Gateway ..> RetrieveOneGateway : <<include>>
HandleGateways ..> RO_Gateway : <<include>>
HandleGateways ..> CreateGateway : <<include>>
HandleGateways ..> UpdateGateway : <<include>>
HandleGateways ..> DeleteGateway : <<include>>

' Inclusioni Sensor
RO_Sensor ..> RetrieveAllSensors : <<include>>
RO_Sensor ..> RetrieveOneSensor : <<include>>
HandleSensors ..> RO_Sensor : <<include>>
HandleSensors ..> CreateSensor : <<include>>
HandleSensors ..> UpdateSensor : <<include>>
HandleSensors ..> DeleteSensor : <<include>>

' Inclusioni Measurements
RO_Measurements ..> NetMeasurements : <<include>>
RO_Measurements ..> NetStats : <<include>>
RO_Measurements ..> NetOutliers : <<include>>
RO_Measurements ..> SensorMeasurements : <<include>>
RO_Measurements ..> SensorStats : <<include>>
RO_Measurements ..> SensorOutliers : <<include>>

HandleMeasurements ..> RO_Measurements : <<include>>
HandleMeasurements ..> StoreSensorMeasurements : <<include>>




```

### UC 1: Autenticazione

| Actors Involved  | Viewer, Operator, Admin|
| :--------------: | :------------------------------------------------------------------: |
| Precondition | L'utente non è autenticato e accede al sistema|
| Post condition | L'utente viene autenticato e può procedere con l'utilizzo del sistema |
| Nominal Scenario | Scenario 1.1 |
| Exceptions | Scenario 1.2, Scenario 1.3, Scenario 1.4 |

##### Scenario 1.1: Autenticazione andata a buon fine

|  Scenario 1.1  |    Autenticazione andata a buon fine                                                                        |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente non è autenticato e accede al sistema |
| Post condition | L'utente viene autenticato e ha accesso alle funzionalità previste per il proprio ruolo   |
| Step# |                                Description                                 |
|  1  | L'utente inserisce username e password validi    |
|  2  | Il sistema verifica i dati inseriti            |
|  3  | Il sistema riconosce l'utente                        |
|  4  | Il sistema genera il token                             |
|  5  | Il sistema restituisce il token                             |
|  6  | L'utente accede alle funzionalità previste per il proprio ruolo     |

##### Scenario 1.2: Utente non presente

|  Scenario 1.2  |         Utente non presente                                                                   |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente non è autenticato e accede al sistema |
| Post condition | L'utente non accede al sistema e gli viene restituito un messaggio d'errore   |
|     Step#      |                                Description                                 |
|  1  | L'utente inserisce un username                            |
|  2  | Il sistema verifica i dati inseriti              |
| 3 | Il sistema non riconosce un utente con le credenziali corrispondenti |
|  4  | Il sistema mostra un messaggio d'errore                  |

##### Scenario 1.3: Credenziali errate

|  Scenario 1.3  |                Credenziali errate                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente non è autenticato e accede al sistema |
| Post condition | L'utente non accede al sistema e gli viene restituito un messaggio d'errore   |
|     Step#      |                                Description                                 |
|  1  | L'utente inserisce username o password errati                |
|  2  | Il sistema verifica i dati inseriti                                         |
| 3 | Il sistema non riconosce le credenziali corrispondenti |
|  4  | Il sistema mostra un messaggio d'errore                    |

##### Scenario 1.4: Errore interno del sistema

|  Scenario 1.4  |                Errore interno del sistema                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  |  L'utente non è autenticato e accede al sistema |
| Post condition | Il sistema invia un messaggio di errore  |
|     Step#      |                                Description                                 |
|  1  | L'utente inserisce username e password                     |
|  2  | Il sistema ha un problema interno nel server                       |
|  3  | Il sistema invia un messaggio di errore                                          |

---

### UC2: Creazione di un nuovo utente

| Actors Involved  | Admin                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | L'admin è autenticato |
|  Post condition  | Il nuovo utente è stato creato e registrato nel sistema |
| Nominal Scenario | Scenario 2.1     |
|    Exceptions    | Scenario 2.2, Scenario 2.3, Scenario 2.4, Scenario 2.5 |

##### Scenario 2.1: Utente creato con successo

|  Scenario 2.1  |                       Utente creato con successo                                                     |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin è autenticato |
| Post condition | L'utente è creato e salvato nel database  |
|     Step#      |                                Description                                 |
|  1  | L'admin inserisce i dati dell'utente                                      |
|  2  | Il sistema verifica i dati inseriti                                       |
|  3  | Il sistema crea e memorizza l'utente nel database               |
|  4  | Il sistema invia conferma della creazione dell'utente          |

##### Scenario 2.2: Admin non autorizzato

|  Scenario 2.2  |                 Admin non autorizzato                                                           |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin non ha un token valido |
| Post condition | Il sistema invia un messaggio di errore e non crea il nuovo utente|
|     Step#      |                                Description                                 |
|  1  | L'admin inserisce i dati dell'utente                                        |
|  2  |  Il sistema verifica il token  e rileva che il token non è valido        |
|  3  | Il sistema invia un messaggio di errore                                  |

##### Scenario 2.3: Permessi insufficienti

|  Scenario 2.3  |               Permessi insufficienti                                 |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente non ha i permessi|
| Post condition | Il sistema invia un messaggio di errore e non crea il nuovo utente  |
|     Step#      |                                Description                                 |
|  1  | L'utente inserisce i dati dell'utente                                |
|  2  | Il sistema verifica i permessi dell'utente                               |
|  3  | Il sistema non trova i permessi necessari                           |
|  4  | Il sistema invia un messaggio di errore                                 |

##### Scenario 2.4: Username già in uso

|  Scenario 2.4  |                 Username già in uso                                             |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin è autenticato |
| Post condition | Il sistema invia un messaggio di errore e non crea il nuovo utente |
|     Step#      |                                Description                                 |
|  1  | L'admin inserisce i dati dell'utente                                |
|  2  | Il sistema verifica i dati inseriti                                            |
|  3  | Il sistema rileva che il nome utente è già in uso                    |
|  4  | Il sistema invia un messaggio di errore                         |

##### Scenario 2.5: Errore interno del sistema

|  Scenario 2.5  |  Errore interno del sistema                  |
| :------------: | :------------------------------------------: |
|  Precondition  |            L'admin è autenticato             |
| Post condition |   Il sistema invia un messaggio di errore    |
|     Step#      |                 Description                  |
|  1  |     L'admin inserisce i dati dell'utente     |
|  2  | Il sistema ha un problema interno nel server |
|  3  |   Il sistema invia un messaggio di errore    |

---

### UC3: Restituzione dell'elenco degli utenti 

| Actors Involved  | Admin                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | L'admin è autenticato |
|  Post condition  | Il sistema restituisce l'elenco degli utenti  |
| Nominal Scenario | Scenario 3.1         |
|    Exceptions    | Scenario 3.2, Scenario 3.3, Scenario 3.4 |

##### Scenario 3.1: Elenco utenti restituito con successo

|  Scenario 3.1  |     Elenco utenti restituito con successo                                    |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin è autenticato |
| Post condition | Il sistema restituisce correttamente l'elenco degli utenti  |
|     Step#      |                                Description                                 |
|  1  | L'admin richiede di visualizzare l'elenco degli utenti                                 |
|  2  | Il sistema verifica i permessi dell'admin |
|  3  | Il sistema processa la richiesta                                          |
|  4  | Il sistema restituisce l'elenco degli utenti                                    |

##### Scenario 3.2: Admin non autorizzato

|  Scenario 3.2  |          Admin non autorizzato                                             |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin non ha un token valido|
| Post condition | Il sistema invia un messaggio di errore e non restituisce l’elenco|
|     Step#      |                                Description                                 |
|  1  | L'admin richiede l'elenco degli utenti                                      |
|  2  |  Il sistema verifica il token  e rileva che il token non è valido           |
|  3  | Il sistema invia un messaggio di errore                           |

##### Scenario 3.3: Permessi insufficienti

|  Scenario 3.3  |      Permessi insufficienti                                                      |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente non ha i permessi sufficienti |
| Post condition | Il sistema invia un messaggio di errore e non restituisce l'elenco degli utenti  |
|     Step#      |                                Description                                 |
|  1  | L'utente richiede l'elenco degli utenti                                   |
|  2  | Il sistema verifica i permessi dell'utente                           |
|  3  | Il sistema non trova i permessi necessari                     |
|  4  | Il sistema invia un messaggio di errore                        |

##### Scenario 3.4: Errore interno del sistema

|  Scenario 3.4  |     Errore interno del sistema                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin è autenticato |
| Post condition | Il sistema invia un messaggio di errore  |
|     Step#      |                                Description                                 |
|  1  | L'admin richiede l'elenco degli utenti                        |
|  2  | Il sistema ha un problema interno nel server                           |
|  3  | Il sistema invia un messaggio di errore                     |

---

### UC4: Restituzione di un singolo utente 

| Actors Involved  | Admin                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | L'admin è autenticato |
|  Post condition  | Il sistema restituisce l'utente richiesto  |
| Nominal Scenario | Scenario 4.1   |
|    Exceptions    | Scenario 4.2, Scenario 4.3, Scenario 4.4, Scenario 4.5 |

##### Scenario 4.1: Utente restituito con successo

|  Scenario 4.1  |       Utente restituito con successo                                          |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin è autenticato |
| Post condition | Il sistema restituisce correttamente l'utente richiesto |
|     Step#      |                                Description                                 |
|  1  | L'admin inserisce i dati dell'utente richiesto                                   |
|  2  | Il sistema verifica i permessi dell'admin |
|  3  | Il sistema verifica la presenza dell'utente                               |
|  4  | Il sistema trova l'utente                                               |
|  5  | Il sistema restituisce l'utente richiesto                              |

##### Scenario 4.2: Admin non autorizzato

|  Scenario 4.2  |        Admin non autorizzato                                               |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin non ha un token valido |
| Post condition | Il sistema invia un messaggio di errore e non restituisce l’utente richiesto|
|     Step#      |                                Description                                 |
|  1  | L'admin inserisce i dati dell'utente richiesto                                     |
|  2  |  Il sistema verifica il token e rileva che il token non è valido           |
|  3  | Il sistema invia un messaggio di errore                                |

##### Scenario 4.3: Permessi insufficienti

|  Scenario 4.3  |     Permessi insufficienti                         |
| :------------: | :---------------------------------------------: |
|  Precondition  |     L'utente non ha i permessi sufficienti      |
| Post condition |     Il sistema invia un messaggio di errore     |
|     Step#      |                   Description                   |
|       1        |      L'utente inserisce i dati dell'utente richiesto     |
|       2        |   Il sistema verifica i permessi dell'utente    |
|       3        | Il sistema non trova i permessi necessari |
|       4        |     Il sistema invia un messaggio di errore     |

##### Scenario 4.4: Errore interno del sistema

|  Scenario 4.4  |           Errore interno del sistema          |
| :------------: | :------------------------------------------: |
|  Precondition  |            L'admin è autenticato             |
| Post condition |   Il sistema invia un messaggio di errore    |
|     Step#      |                 Description                  |
|       1        |     L'admin inserisce i dati dell'utente richiesto    |
|       2        | Il sistema ha un problema interno nel server |
|       3        |   Il sistema invia un messaggio di errore    |

##### Scenario 4.5: Utente non trovato

|  Scenario 4.5  |    Utente non trovato                     |
| :------------: | :-----------------------------------------: |
|  Precondition  |            L'admin è autenticato            |
| Post condition |   Il sistema invia un messaggio di errore   |
|     Step#      |                 Description                 |
|       1        |    L'admin inserisce i dati dell'utente     |
|       2        | Il sistema verifica la presenza dell'utente |
|       3        |   Il sistema non trova l'utente richiesto   |
|       4        |   Il sistema invia un messaggio di errore   |

---

### UC5: Eliminazione di un singolo utente

| Actors Involved  | Admin                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | L'admin è autenticato |
|  Post condition  | L'utente è stato rimosso dal sistema   |
| Nominal Scenario | Scenario 5.1        |
|    Exceptions    | Scenario 5.2, Scenario 5.3, Scenario 5.4, Scenario 5.5 |

##### Scenario 5.1: Utente eliminato con successo

|  Scenario 5.1  |      Utente eliminato con successo          |
| :------------: | :-----------------------------------------: |
|  Precondition  |            L'admin è autenticato            |
| Post condition |  Il sistema elimina correttamente l'utente  |
|     Step#      |                 Description                 |
|       1        |    L'admin inserisce i dati dell'utente da eliminare    |
|       2        | Il sistema verifica la presenza dell'utente |
|       3        |          Il sistema trova l'utente          |
|       4        |   Il sistema elimina l'utente selezionato   |

##### Scenario 5.2: Admin non autorizzato

|  Scenario 5.2  |        Admin non autorizzato                                           |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin non ha un token valido      |
| Post condition | Il sistema invia un messaggio di errore e non elimina l’utente|
| Step# | Description |
|  1  |  L'admin inserisce i dati dell'utente da eliminare                            |
|  2  |  Il sistema verifica il token  e rileva che il token non è valido       |
|  3  | Il sistema invia un messaggio di errore                                     |

##### Scenario 5.3: Permessi insufficienti

|  Scenario 5.3  |     Permessi insufficienti                                             |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente non ha i permessi sufficienti |
| Post condition | Il sistema invia un messaggio di errore|
| Step# | Description |
|  1  | L'utente inserisce i dati dell'utente da eliminare                           |
|  2  | Il sistema verifica i permessi dell'utente                      |
|  3  | Il sistema non trova i permessi necessari                   |
|  4  | Il sistema invia un messaggio di errore                                |

##### Scenario 5.4: Errore interno del sistema

|  Scenario 5.4  |     Errore interno del sistema                                                 |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin è autenticato |
| Post condition | Il sistema invia un messaggio di errore  |
| Step# | Description |
|  1  | L'admin inserisce i dati dell'utente da eliminare                      |
|   2  | Il sistema ha un problema interno nel server                        |
|   3  | Il sistema invia un messaggio di errore                      |

##### Scenario 5.5: Utente non trovato

|  Scenario 5.5  |        Utente non trovato                                                    |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'admin è autenticato |
| Post condition | Il sistema invia un messaggio di errore e non elimina l'utente   |
| Step# | Description |
|-------|-------------|
|  1  | L'admin inserisce i dati dell'utente da eliminare                |
|  2  | Il sistema verifica la presenza dell'utente                     |
|  3  | Il sistema non trova l'utente richiesto                                    |
|  4  | Il sistema invia un messaggio di errore                                 |

---

### UC6: Visualizzazione Networks

| Attori coinvolti | Admin, Operator, Viewer |
| :------------------: | :--------------------------: |
| Precondition     | L'utente è autenticato |
| Post condition   | L'utente ha visualizzato tutti i Network |
| Scenario Nominale | Scenario 6.1 |
| Varianti         |  |
| Eccezioni       | Scenario 6.2, Scenario 6.3|

##### Scenario 6.1: Utente visualizza tutti i Network

|Scenario 6.1 |Utente visualizza tutti i Network|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente |
| Pre condition   | Esiste almeno un Network nel database |
| Post condition   | L'utente ha visualizzato correttamente i dettagli di tutti i Network |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Tutti i Network' |
| 4   | Il sistema restituisce correttamente i dettagli di tutti i Networks, compresi i gateway ad essi collegati|
| 5   | L'utente visualizza le informazioni richieste  |

##### Scenario 6.2: Errore di autenticazione: token non valido

|Scenario 6.2 |Errore di autenticazione: token non valido|
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente è autenticato (ma il token ha un formato non valido) |
| Pre condition    | Esiste almeno un Network nel database |
| Post condition   | Il sistema impedisce l'accesso e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema verifica il token di autenticazione |
| 3   | Il sistema rileva che il formato del token è non valido |
| 4   | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 5   | L'utente non riesce a visualizzare i dati richiesti |

##### Scenario 6.3: Errore interno del server durante il recupero dei Network

|Scenario 6.3 |Errore interno del server durante il recupero dei Network|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente |
| Pre condition    | Esiste almeno un Network nel database |
| Post condition   | Il sistema non restituisce i dati e segnala un errore interno |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema tenta di recuperare i dettagli di tutti i Network |
| 3   | Si verifica un errore interno durante l'elaborazione della richiesta |
| 4   | Il sistema restituisce un messaggio di errore: "Internal server error" |
| 5   | L'utente non riesce a visualizzare le informazioni richieste |

---

### UC7: Creazione Network
| Attori coinvolti  | Admin, Operator |
|------------------|--------------------------|
| Precondition     | L'utente è autenticato |
| Post condition   | L'utente ha aggiunto un nuovo Network |
| Scenario Nominale | Scenario 7.1 |
| Varianti         |  |
| Eccezioni       | Scenario 7.2, Scenario 7.3, Scenario 7.4, Scenario 7.5,|

##### Scenario 7.1: Utente crea un nuovo Network

|Scenario 7.1 |Utente crea un nuovo Network|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato |
| Post condition   | L'utente ha aggiunto un nuovo Network al sistema |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Aggiungi un nuovo Network' |
| 4   | Il sistema restituisce il form relativo alla creazione di un nuovo Network|
| 5   | L'utente inserisce le informazioni richieste  |
| 6   | Il sistema verifica che tutti i dati inseriti siano corretti, aggiunge il Network al database e restituisce un messaggio di conferma|
| 7   | L'utente visualizza il messaggio di conferma |

##### Scenario 7.2: Errore di autenticazione: token non valido

|Scenario 7.2 |Errore di autenticazione: token non valido|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato (ma il token ha un formato non valido) |
| Post condition    | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema verifica il token di autenticazione |
| 3   | Il sistema rileva che il formato del token è non valido |
| 4   | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 5   | L'utente non riesce ad accedere alla funzionalità di creazione del Network |

##### Scenario 7.3: Errore di autorizzazione: privilegi insufficienti

|Scenario 7.3 |Errore di autorizzazione: privilegi insufficienti|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente (ma è un Viewer) |
| Post condition    | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Aggiungi un nuovo Network' |
| 4   | Il sistema verifica i privilegi associati all'utente |
| 5   | Il sistema rileva che l'utente non dispone dei diritti necessari per creare un Network |
| 6   | Il sistema restituisce un messaggio di errore: "Forbidden: insufficient rights" |
| 7   | L'utente non può accedere al form di creazione del Network |

##### Scenario 7.4: Errore: Codice del Network già utilizzato

|Scenario 7.4 | Errore: Codice del Network già utilizzato|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente |
| Post condition   | Il Network non viene aggiunto e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Aggiungi un nuovo Network' |
| 4   | Il sistema restituisce il form relativo alla creazione di un nuovo Network|
| 5   | L'utente inserisce le informazioni richieste  |
| 6   | Il sistema verifica che tutti i dati inseriti siano corretti, ma rileva che il codice Network è già presente nel database|
| 7   | Il sistema restituisce un messaggio di errore: "Codice Network già in uso" |
| 8   | L'utente visualizza il messaggio di errore |

##### Scenario 7.5: Errore interno del server

|Scenario 7.5 |Errore interno del server|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente |
| Post condition   | Il Network non viene aggiunto e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Aggiungi un nuovo Network' |
| 4   | Il sistema restituisce il form relativo alla creazione di un nuovo Network|
| 5   | L'utente inserisce le informazioni richieste  |
| 6   | Il sistema verifica che tutti i dati inseriti siano corretti e tenta di salvarli, ma si verifica un errore interno nel server|
| 7   | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 8   | L'utente visualizza il messaggio di errore |

---

### UC8: Visualizzazione di un Network
| Attori coinvolti  | Admin, Operator, Viewer |
|------------------|--------------------------|
| Precondition     | L'utente è autenticato |
| Post condition   | L'utente visualizza le informazioni del Network richiesto |
| Scenario Nominale | Scenario 8.1 |
| Varianti         |  |
| Eccezioni       | Scenario 8.2, Scenario 8.3, Scenario 8.4|

##### Scenario 8.1: Utente visualizza correttamente il network

|Scenario 8.1 |Utente visualizza correttamente il network |
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato |
| Post condition   | L'utente visualizza correttamente il network richiesto |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice e ne restituisce i dettagli|
| 5   | L'utente visualizza i dettagli del Network richiesto |

##### Scenario 8.2: Errore di autenticazione: token non valido

|Scenario 8.2 |Errore di autenticazione: token non valido|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato (ma il token ha un formato non valido) |
| Post condition    | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica il token di autenticazione |
| 5   | Il sistema rileva che il formato del token è non valido |
| 6   | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 7   | L'utente non riesce a visualizzare le informazioni del Network richiesto |

##### Scenario 8.3: Errore: Network non trovato

|Scenario 8.3 | Errore: Network non trovato |
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato |
| Post condition   | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice, non lo trova e restituisce un messaggio di errore|
| 5   | L'utente visualizza il messaggio di errore "Network non trovato" |

##### Scenario 8.4: Errore interno del server

|Scenario 8.4  | Errore interno del server|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente |
| Post condition   | Il Network non viene aggiunto e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | Il sistema restituisce la sezione relativa ai Network|
| 4   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 5   | Il sistema verifica che il network code sia corretto e cerca di recuperare le informazioni, ma si verifica un errore interno nel server|
| 6   | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 7   | L'utente visualizza il messaggio di errore |

---

### UC9: Modifica di un Network
| Attori coinvolti  | Admin, Operator, Viewer |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente è autenticato |
| Post condition   | L'utente modifica le informazioni del Network richiesto |
| Scenario Nominale | Scenario 9.1 |
| Varianti         |  |
| Eccezioni       | Scenario 9.2, Scenario 9.3, Scenario 9.4, Scenario 9.5, Scenario 9.6|

##### Scenario 9.1: Utente modifica correttamente il network

|Scenario 9.1 | Utente modifica correttamente il network |
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato |
| Post condition   | L'utente modifica correttamente il network richiesto |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice e ne restituisce i dettagli|
| 5   | L'utente clicca su "Modifica Network" e inserisce i nuovi parametri del Network |
| 6   | Il sistema memorizza le nuove informazioni e visualizza un messaggio di conferma |
| 7   | L'utente visualizza il messaggio di conferma |

##### Scenario 9.2: Errore di autenticazione: token non valido

|Scenario 9.2 | Errore di autenticazione: token non valido|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato (ma il token ha un formato non valido) |
| Post condition    | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice e ne restituisce i dettagli|
| 5   | L'utente clicca su "Modifica Network" e inserisce i nuovi parametri del Network |
| 6   | Il sistema verifica il token di autenticazione |
| 7   | Il sistema rileva che il formato del token è non valido |
| 8 | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 9  | L'utente non riesce a visualizzare le informazioni del Network richiesto |

##### Scenario 9.3: Errore di autorizzazione: privilegi insufficienti

|Scenario 9.3 | Errore di autorizzazione: privilegi insufficienti|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente (ma è un Viewer) |
| Post condition    | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice e ne restituisce i dettagli|
| 5   | L'utente clicca su "Modifica Network" e inserisce i nuovi parametri del Network |
| 6   | Il sistema rileva che l'utente non dispone dei diritti necessari per creare un Network |
| 7   | Il sistema restituisce un messaggio di errore: "Forbidden: insufficient rights" |
| 8   | L'utente visualizza il messaggio di errore |

##### Scenario 9.4: Errore: Network non trovato

|Scenario 9.4 | Errore: Network non trovato |
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato |
| Post condition   | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice, non lo trova e restituisce un messaggio di errore|
| 5   | L'utente visualizza il messaggio di errore "Network non trovato" |

##### Scenario 9.5: Errore: Codice del Network già utilizzato

|Scenario 9.5 | Errore: Codice del Network già utilizzato|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente |
| Post condition   | Il Network non viene modificato e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice e ne restituisce i dettagli|
| 5   | L'utente clicca su "Modifica Network" e inserisce i nuovi parametri del Network |
| 6   | Il sistema verifica che tutti i dati inseriti siano corretti, ma rileva che il nuovo codice Network è già presente nel database|
| 7   | Il sistema restituisce un messaggio di errore: "Codice Network già in uso" |
| 8   | L'utente visualizza il messaggio di errore |

##### Scenario 9.6: Errore interno del server

|Scenario 9.6 | Errore interno del server|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente |
| Post condition   | Il Network non viene modificato e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice e ne restituisce i dettagli|
| 5   | L'utente clicca su "Modifica Network" e inserisce i nuovi parametri del Network |
| 6   | Il sistema verifica che tutti i dati inseriti siano corretti e cerca di aggiornare le informazioni, ma si verifica un errore interno nel server|
| 7   | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 8   | L'utente visualizza il messaggio di errore |

---

### UC10: Rimozione di un Network
| Attori coinvolti | Admin, Operator, Viewer |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente è autenticato |
| Post condition   | L'utente rimuove il Network richiesto |
| Scenario Nominale | Scenario 10.1 |
| Varianti         |  |
| Eccezioni       | Scenario 10.2, Scenario 10.3, Scenario 10.4, Scenario 10.5|

##### Scenario 10.1: Utente modifica correttamente il network

|Scenario 10.1 |Utente modifica correttamente il network |
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato |
| Post condition   | L'utente modifica correttamente il network richiesto |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice e ne restituisce i dettagli|
| 5   | L'utente clicca su "Rimuovi Network"|
| 6   | Il sistema rimuove il Network e le informazioni ad esso relative dal database |
| 7   | L'utente visualizza il messaggio di conferma |

##### Scenario 10.2: Errore di autenticazione: token non valido

|Scenario 10.2 | Errore di autenticazione: token non valido|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato (ma il token ha un formato non valido) |
| Post condition    | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice e ne restituisce i dettagli|
| 5   | L'utente clicca su "Rimuovi Network" |
| 6   | Il sistema verifica il token di autenticazione |
| 7   | Il sistema rileva che il formato del token è non valido |
| 8   | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 9   | L'utente non riesce a rimuovere il Network richiesto |

##### Scenario 10.3: Errore di autorizzazione: privilegi insufficienti

|Scenario 10.3 | Errore di autorizzazione: privilegi insufficienti|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente (ma è un Viewer) |
| Post condition    | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice e ne restituisce i dettagli|
| 5   | L'utente clicca su "Rimuovi Network"|
| 6   | Il sistema rileva che l'utente non dispone dei diritti necessari per rimuovere un Network |
| 7   | Il sistema restituisce un messaggio di errore: "Forbidden: insufficient rights" |
| 8   | L'utente visualizza il messaggio di errore |

##### Scenario 10.4: Errore: Network non trovato

|Scenario 10.4  | Errore: Network non trovato |
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato |
| Post condition   | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice, non lo trova e restituisce un messaggio di errore|
| 5   | L'utente visualizza il messaggio di errore "Network non trovato" |

##### Scenario 10.5: Errore interno del server

|Scenario 10.5 | Errore interno del server|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente |
| Post condition   | Il Network non viene rimosso e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Network' |
| 2   | Il sistema restituisce la sezione relativa ai Network|
| 3   | L'utente clicca sul pulsante 'Cerca Network' e inserisce il codice del Network di suo interesse |
| 4   | Il sistema verifica che esista un Network con questo codice e ne restituisce i dettagli|
| 5   | L'utente clicca su "RImuovi Network"|
| 6   | Il sistema cerca di rimuovere il Network, ma si verifica un errore interno nel server|
| 7   | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 8   | L'utente visualizza il messaggio di errore |

---

### UC11: Visualizzazione gateway

| Actors Involved  | Admin, Operator, Viewer |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente ha effettuato correttamente il login |
| Post condition   | L'utente ha visualizzato informazioni relative ad almeno un gateway |
| Nominal Scenario | Scenario 11.1 |
| Variants         | Scenario 11.2 |
| Exceptions       | Scenario 11.3, Scenario 11.4, Scenario 11.5, Scenario 11.6|

#### Scenario 11.1: Utente visualizza correttamente dettagli di un singolo gateway

| Scenario 11.1 | Utente visualizza dettagli di un singolo gateway |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | Esiste almeno un gateway registrato |
| Post condition | I dettagli completi del gateway vengono visualizzati correttamente |
| Step# | Description |
| 1 | L'utente accede alla sezione "Gateway" e visualizza l'elenco dei gateway relativi ad una rete |
| 2 | L'utente sceglie il gateway di interesse |
| 3 | Il sistema trova il gateway e ne mostra le informazioni relative|
| 4 | L'utente esamina le informazioni fornite |

#### Scenario 11.2: Utente visualizza correttamente dettagli dei gateway di una rete specifica

| Scenario 11.2 | Utente visualizza dettagli dei gateway di una rete specifica |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | Esiste almeno una rete registrata |
| Post condition | I dettagli dei gateway della rete scelta vengono visualizzati |
| Step# | Description |
| 1 | L'utente accede alla sezione "networks" e specifica la rete di interesse|
| 2 | Il sistema mostra la rete scelta all'utente |
| 3 | L'utente seleziona la visualizzazione di tutti i gateway relativi |
| 4 | Il sistema restituisce i dettagli dei gateway presenti nella rete |
| 5 | L'utente esamina le informazioni fornite |

#### Scenario 11.3: Utente chiede di visulizzare informazioni relative ad un gateway che non esiste

| Scenario 11.3 | Utente chiede di visulizzare informazioni relative ad un gateway che non esiste |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | Esiste almeno un gateway registrato |
| Post condition | Viene mostrato un errore |
| Step# | Description |
| 1 | L'utente accede alla sezione "Gateway" e visualizza l'elenco dei gateway |
| 2 | L'utente sceglie il gateway di interesse |
| 3 | Il sistema non trova il gateway scelto |
| 4 | Il sistema notifica l'utente che il gateway scelto non è stato trovato |

#### Scenario 11.4: Utente visualizza dettagli dei gateway di una rete specifica che non esiste

| Scenario 11.4 | Utente visualizza dettagli dei gateway di una rete specifica che non esiste |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | Esiste almeno una rete registrata |
| Post condition | Viene mostrato un errore |
| Step# | Description |
| 1 | L'utente accede alla sezione "networks" e specifica la rete di interesse|
| 2 | Il sistema cerca la rete ma non la trova |
| 3 | Il sistema notifica l'utente che la rete scelta non è stata trovata|

#### Scenario 11.5: Errore di autenticazione: token non valido

| Scenario 11.5 | Errore di autenticazione: token non valido |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente è autenticato (ma il token ha un formato non valido) |
| Pre condition    | Esiste almeno un Gateway nel database |
| Post condition   | Il sistema impedisce l'accesso e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente accede alla sezione "gateways" |
| 2   | Il sistema verifica il token di autenticazione |
| 3   | Il sistema rileva che il formato del token è non valido |
| 4   | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 5   | L'utente non riesce a visualizzare i dati richiesti |

#### Scenario 11.6: Errore interno del server durante il visualizzazione gateway

| Scenario 11.6 | Errore interno del server durante il calcolo delle statistiche |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente è autenticato correttamente |
| Post condition | Le statistiche non vengono visualizzate e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente accede alla sezione "gateways" specificando la rete di interesse |
| 2 | Si verifica un errore interno nel server che non permette la visualizzazione dei gateway associati |
| 3 | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 4 | L'utente visualizza il messaggio di errore |

---

### UC12: Crea nuovo gateway

| Actors Involved  | Admin, Operator |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente autorizzato ha effettuato correttamente il login |
| Post condition   | L'utente ha creato un nuovo gateway |
| Nominal Scenario | Scenario 12.1 |
| Exceptions       | Scenario 12.2, Scenario 12.3, Scenario 12.4, Scenario 12.5, Scenario 12.6, Scenario 12.7|

#### Scenario 12.1: L'utente crea correttamente un nuovo gateway

| Scenario 12.1 | L'utente crea correttamente un nuovo gateway |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato con ruolo Admin o Operator |
| Precondition | Esiste almeno una rete a cui associare il gateway |
| Post condition | Il gateway è stato correttamente registrato nel sistema |
| Step# | Description |
| 1 | L'utente accede alla sezione "Gateway" e seleziona "Nuovo gateway" |
| 2 | L'utente inserisce i dati richiesti (macAddress obbligatorio) |
| 3 | Il sistema verifica la validità dei dati |
| 4 | Il sistema registra il gateway e lo associa alla rete selezionata |
| 5 | L'utente riceve conferma della creazione avvenuta |

#### Scenario 12.2: Inserimento dati incompleto o errato

| Scenario 12.2 | L'utente inserisce dati mancanti o non validi |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | Il sistema segnala l'errore e non crea il gateway |
| Step# | Description |
| 1 | L'utente compila il form con dati incompleti o errati |
| 2 | Il sistema valida i dati e rileva un errore |
| 3 | Il sistema mostra un messaggio di errore all'utente |

#### Scenario 12.3: L'utente tenta di creare un gateway con MAC address già esistente

| Scenario 12.3 | L'utente tenta di creare un gateway con MAC address già esistente |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | Il gateway non viene creato, il sistema notifica l'errore |
| Step# | Description |
| 1 | L'utente compila il form di creazione con un MAC address già usato |
| 2 | Il sistema verifica l'univocità del MAC address |
| 3 | Il sistema rileva conflitto e informa l'utente |

#### Scenario 12.4: Errore di autenticazione: token non valido

| Scenario 12.4 | Errore di autenticazione: token non valido |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente è autenticato (ma il token ha un formato non valido) |
| Post condition   | Il sistema impedisce la creazione di un gateway e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente accede alla sezione "gateways" |
| 2   | Il sistema verifica il token di autenticazione |
| 3   | Il sistema rileva che il formato del token è non valido |
| 4   | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 5   | L'utente non riesce a creare il gateway |

#### Scenario 12.5: L'utente tenta di creare un gateway ed associarlo ad una rete che pero' non esiste

| Scenario 12.5 | L'utente tenta di creare un gateway ed associarlo ad una rete che pero' non esiste |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato con ruolo Admin o Operator |
| Post condition   | Il sistema impedisce la creazione di un gateway e restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente accede alla sezione "Gateway" e seleziona "Nuovo gateway" |
| 2 | L'utente inserisce i dati richiesti (macAddress obbligatorio) |
| 3 | Il sistema verifica la validità dei dati |
| 4 | Il sistema registra il gateway ma non trova la rete selezionata |
| 5 | Il sistema mostra un messaggio di errore all'utente |

#### Scenario 12.6: L'utente cerca di creare un nuovo gateway ma non ha i privilegi sufficienti

|Scenario 12.6 |L'utente cerca di creare un nuovo gateway ma non ha i privilegi sufficienti|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente (ma è un Viewer) |
| Post condition    | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente accede alla sezione "Gateway" e seleziona "Nuovo gateway" |
| 2 | Il sistema verifica i privilegi associati all'utente |
| 3 | Il sistema rileva che l'utente non dispone dei diritti necessari per creare un Network |
| 4 | Il sistema restituisce un messaggio di errore |
| 5 | L'utente non può accedere al form di creazione del Network |

#### Scenario 12.7: Errore interno del server durante la creazione di un gateway

| Scenario 12.7 | Errore interno del server durante la creazione di un nuovo gateway |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente è autenticato correttamente |
| Post condition | Il gateway non viene creato e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente accede alla sezione "Gateway" e seleziona "Nuovo gateway" |
| 2 | Il sistema restituisce il form per la creazione di un nuovo gateway |
| 3 | L'utente inserisce i dati richiesti (macAddress obbligatorio) |
| 4 | Il sistema verifica la correttezza dei dati e tenta di salvarli |
| 5 | Si verifica un errore interno nel server |
| 6 | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 7 | L'utente visualizza il messaggio di errore |

---

### UC13: Aggiorna un gateway

| Actors Involved  | Admin, Operator |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | Utente autenticato con ruolo Admin o Operator |
| Post condition   | L'utente ha aggiornato i dettagli di un gateway |
| Nominal Scenario | Scenario 13.1 |
| Exceptions       | Scenario 13.2, Scenario 13.3, Scenario 13.4, Scenario 13.5, Scenario 13.6, Scenario 13.7 |

#### Scenario 13.1: Aggiornamento corretto dei dati di un gateway

| Scenario 13.1 | L'utente aggiorna correttamente i dati di un gateway |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato con ruolo Admin o Operator |
| Precondition | Il gateway esiste nel sistema |
| Post condition | I nuovi dati del gateway vengono salvati |
| Step# | Description |
| 1 | L'utente accede alla sezione "Gateway" e seleziona un gateway esistente |
| 2 | L'utente modifica i dati (es. nome, descrizione, macAddress) |
| 3 | Il sistema valida i dati aggiornati |
| 4 | Il sistema salva le modifiche |
| 5 | L'utente riceve conferma dell'avvenuto aggiornamento |

#### Scenario 13.2: Il gateway non esiste

| Scenario 13.2 | L'utente tenta di aggiornare un gateway non esistente |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | Il sistema mostra un messaggio di errore |
| Step# | Description |
| 1 | L'utente seleziona un MAC address non presente nel sistema |
| 2 | Il sistema non trova il gateway |
| 3 | Il sistema informa l'utente che il gateway non è stato trovato |

#### Scenario 13.3: L'utente inserisce un nuovo MAC address già usato da un altro gateway

| Scenario 13.3 | L'utente inserisce un nuovo MAC address già usato da un altro gateway |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | L’aggiornamento viene bloccato, viene segnalato il conflitto |
| Step# | Description |
| 1 | L'utente inserisce un nuovo MAC address già in uso |
| 2 | Il sistema controlla e rileva duplicato |
| 3 | Il sistema informa l’utente che il MAC address non è disponibile |

#### Scenario 13.4: Errore di autenticazione: token non valido

| Scenario 13.4 | Errore di autenticazione: token non valido |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente è autenticato (ma il token ha un formato non valido) |
| Post condition   | Il sistema impedisce l'aggiornamento del gateway e restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente invia una richiesta di aggiornamento gateway |
| 2 | Il sistema verifica il token di autenticazione |
| 3 | Il sistema rileva che il formato del token è non valido |
| 4 | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 5 | Il gateway non viene aggiornato |

#### Scenario 13.5: L'utente non ha i privilegi per modificare un gateway

| Scenario 13.5 | L'utente non ha i privilegi per modificare un gateway |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente è autenticato correttamente (ma è un Viewer) |
| Post condition | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente prova ad accedere alla sezione di modifica del gateway |
| 2 | Il sistema verifica i privilegi dell’utente |
| 3 | Il sistema rileva che l'utente non ha diritti di modifica |
| 4 | Il sistema restituisce un messaggio: "Forbidden: Insufficient rights" |
| 5 | Il gateway non viene modificato |

#### Scenario 13.6: Network o Gateway non trovati

| Scenario 13.6 | L'utente tenta di aggiornare un gateway ma la rete o il gateway non esistono |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato con ruolo Admin o Operator |
| Post condition | Il sistema segnala un errore e non aggiorna il gateway |
| Step# | Description |
| 1 | L'utente accede alla sezione "Gateway" e seleziona un gateway associato ad una rete |
| 2 | Il sistema non trova la rete o il gateway nel sistema |
| 3 | Il sistema mostra un messaggio di errore |
| 4 | Il gateway non può essere modificato |

#### Scenario 13.7: Errore interno del server durante l’aggiornamento del gateway

| Scenario 13.7 | Errore interno del server durante l’aggiornamento del gateway |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente è autenticato correttamente |
| Post condition | Il gateway non viene aggiornato e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente accede alla sezione "Gateway" e seleziona un gateway esistente |
| 2 | L'utente modifica i dati (es. nome, descrizione, macAddress) |
| 3 | Il sistema verifica i dati e tenta di salvare le modifiche |
| 4 | Si verifica un errore interno nel server |
| 5 | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 6 | L'utente visualizza il messaggio di errore |

---

### UC14: Cancella un gateway

| Actors Involved  | Admin, Operator |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | Utente autenticato con ruolo Admin o Operator |
| Post condition   | Il gateway è stato rimosso dal sistema |
| Nominal Scenario | Scenario 14.1 |
| Exceptions       | Scenario 14.2, Scenario 14.3, Scenario 14.4, Scenario 14.5, Scenario 14.6 |

#### Scenario 14.1: Rimozione corretta di un gateway

| Scenario 14.1 | L'utente rimuove correttamente un gateway dal sistema |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato con ruolo Admin o Operator |
| Precondition | Il gateway da rimuovere esiste |
| Post condition | Il gateway viene rimosso dal sistema |
| Step# | Description |
| 1 | L'utente accede alla lista dei gateway |
| 2 | L'utente seleziona il gateway da eliminare |
| 3 | Il sistema chiede conferma |
| 4 | L'utente conferma l’eliminazione |
| 5 | Il sistema elimina il gateway e conferma l’operazione |

#### Scenario 14.2: Gateway non trovato

| Scenario 14.2 | L'utente tenta di cancellare un gateway non esistente |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | Il sistema mostra un messaggio di errore |
| Step# | Description |
| 1 | L'utente prova a eliminare un gateway con MAC address inesistente |
| 2 | Il sistema non trova il gateway |
| 3 | Il sistema mostra errore "gateway non trovato" |

#### Scenario 14.3: Errore di autenticazione: token non valido

| Scenario 14.3 | Errore di autenticazione: token non valido |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente è autenticato (ma con token malformato) |
| Post condition | Il sistema rifiuta l'operazione e segnala l'errore |
| Step# | Description |
| 1 | L'utente invia una richiesta di cancellazione |
| 2 | Il sistema analizza il token di autenticazione |
| 3 | Il token risulta malformato |
| 4 | Il sistema mostra errore "Unauthorized: invalid token format" |
| 5 | Il gateway non viene eliminato |

#### Scenario 14.4: Utente con privilegi insufficienti tenta di cancellare

| Scenario 14.4 | Utente con privilegi insufficienti tenta di cancellare un gateway |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente è autenticato correttamente ma ha ruolo Viewer |
| Post condition | Il sistema rifiuta l'operazione |
| Step# | Description |
| 1 | L'utente tenta di accedere alla sezione di eliminazione gateway |
| 2 | Il sistema rileva che l’utente ha privilegi insufficienti |
| 3 | Il sistema mostra errore "Forbidden: Insufficient rights" |
| 4 | Il gateway non viene rimosso |

#### Scenario 14.5: Network o Gateway non trovati

| Scenario 14.5 | L'utente tenta di cancellare un gateway ma la rete o il gateway non esistono |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato con ruolo Admin o Operator |
| Post condition | Il sistema rifiuta l’operazione con messaggio di errore |
| Step# | Description |
| 1 | L'utente seleziona una rete e un gateway da eliminare |
| 2 | Il sistema cerca la rete e il gateway |
| 3 | Il sistema non trova uno dei due |
| 4 | Il sistema restituisce errore "Entity not found" |

#### Scenario 14.6: Errore interno del server durante la cancellazione del gateway

| Scenario 14.6 | Errore interno del server durante la cancellazione del gateway |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente è autenticato correttamente |
| Post condition | Il gateway non viene rimosso e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente accede alla lista dei gateway |
| 2 | L'utente seleziona il gateway da eliminare |
| 3 | Il sistema chiede conferma dell’operazione |
| 4 | L'utente conferma la cancellazione |
| 5 | Il sistema tenta di eseguire l'eliminazione, ma si verifica un errore interno |
| 6 | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 7 | L'utente visualizza il messaggio di errore |

---

### UC15: Visualizzazione dei Sensori

| Actors Involved  | Viewer, Operator, Admin|
| :--------------: | :------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un gateway valido |
| Post condition | Il sistema visualizza i sensori associati al gateway |
| Nominal Scenario | Scenario 15.1 |
| Exceptions | Scenario 15.2, Scenario 15.3, Scenario 15.4 |

##### Scenario 15.1: Visualizzazione corretta sensori associati ad un gateway

|  Scenario S15.1  | Visualizzazione corretta sensori associati ad un gateway |
| :------------: | :----------------------------: |
|  Precondition  | L’utente ha selezionato un gateway valido |
| Post condition | Il sistema ritorna la lista dei sensori associati |
|     Step#      |                                Description                                 |
|  1  | L’utente seleziona un gateway dalla dashboard |
|  2  | Il sistema verifica la presenza di sensori associati al gateway |
|  3  | Il sistema ritorna la lista di sensori associati |
|  4  | L'utente visualizza la lista di sensori |

##### Scenario 15.2: Gateway senza sensori associati

|  Scenario S15.2  | Gateway senza sensori associati |
| :------------: | :----------------------------: |
|  Precondition  | L’utente ha selezionato un gateway valido |
| Post condition | Il sistema informa che il gateway non ha sensori associati |
|     Step#      |                                Description                                 |
|  1  | L’utente seleziona un gateway dalla dashboard |
|  2  | Il sistema verifica la presenza di sensori associati al gateway |
|  3  | Il sistema rileva che il gateway non ha sensori associati |
|  4  | Il sistema restituisce un messaggio: “Questo gateway non ha sensori associati” |
|  5  | La lista dei sensori non viene visualizzata |

##### Scenario 15.3: Errore nel recupero dei sensori dal database

| Scenario S15.3 | Errore nel recupero dei sensori dal database |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un gateway valido |
| Post condition | Il sistema restituisce un errore tecnico |
| Step# | Description |
| 1 | L’utente seleziona un gateway dalla dashboard |
| 2 | Il sistema effettua una query per recuperare i sensori associati |
| 3 | Si verifica un errore nel database durante il recupero dei dati |
| 4 | Il sistema restituisce un messaggio: “Errore nel recupero dei dati dal database” |
| 5 | I sensori non vengono visualizzati |

##### Scenario 15.4: Timeout nella risposta del database

| Scenario S15.4 | Timeout nella risposta del database |
| :------------: | :------------------------------------------------------------------------: |
| Precondition  | L’utente ha selezionato un gateway valido |
| Post condition | Il sistema mostra un errore di timeout |
| Step# | Description |
| 1 | L’utente seleziona un gateway dalla dashboard |
| 2 | Il sistema effettua una richiesta al database per ottenere i sensori |
| 3 | Il database non risponde entro il tempo previsto |
| 4 | Il sistema restituisce un messaggio: “Timeout nella risposta del server” |
| 5 | I sensori non vengono visualizzati |

---

### UC16: Aggiunta di un nuovo Sensore

| Actors Involved  | Operator, Admin |
| :--------------: | :------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un gateway esistente e ha aperto il modulo di creazione del sensore |
| Post condition | Il sistema crea e salva il nuovo sensore o restituisce un errore se non riesce a farlo |
| Nominal Scenario | Scenario 16.1 |
| Exceptions | Scenario 16.2, Scenario 16.3, Scenario 16.4, Scenario 16.5 |

##### Scenario 16.1: Sensore creato e salvato nel sistema

| Scenario S16.1 | Sensore creato e salvato nel sistema |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un gateway e compilato il modulo “Nuovo Sensore” |
| Post condition | Il sistema crea e memorizza il sensore |
| Step# | Description |
| 1 | L’utente apre il modulo “Nuovo Sensore” e lo compila |
| 2 | Il sistema verifica i dati inseriti nel modulo |
| 3 | Il sistema registra il sensore e lo associa al gateway indicato |
| 4 | L'utente riceve conferma della creazione |

##### Scenario 16.2: Modulo di creazione sensore non valido

| Scenario S16.2 | Modulo di creazione sensore non valido |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un gateway e compilato il modulo “Nuovo Sensore” |
| Post condition | Il sistema non crea il sensore e restituisce un errore |
| Step# | Description |
| 1 | L’utente apre il modulo “Nuovo Sensore” e lo compila |
| 2 | Il sistema verifica i dati inseriti nel modulo |
| 3 | Il sistema rileva che i dati non sono validi (es. campi obbligatori non compilati o formato errato) |
| 4 | Il sistema restituisce un messaggio: “I dati inseriti non sono validi” |
| 5 | Il sensore non viene creato |

##### Scenario 16.3: Gateway non disponibile al momento della creazione del sensore

| Scenario S16.3 | Gateway non disponibile al momento della creazione del sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un gateway esistente |
| Post condition | Il sistema non crea il sensore e mostra un errore |
| Step# | Description |
| 1 | L’utente seleziona un gateway valido |
| 2 | Il sistema tenta di interagire con il gateway per creare il sensore |
| 3 | Il gateway non è disponibile (es. disconnessione, non raggiungibile) |
| 4 | Il sistema restituisce un messaggio: “Gateway non disponibile” |
| 5 | Il sensore non viene creato |

##### Scenario 16.4: Errore nel salvataggio del sensore nel database

| Scenario S16.4 | Errore nel salvataggio del sensore nel database |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | I dati del sensore sono validi e pronti per essere salvati |
| Post condition | Il sensore non viene creato e il sistema mostra un errore |
| Step# | Description |
| 1 | L’utente conferma la creazione del sensore |
| 2 | Il sistema tenta di salvare il sensore nel database |
| 3 | Si verifica un errore nel salvataggio (es. problema con il database) |
| 4 | Il sistema restituisce un errore: “Errore nel salvataggio del sensore” |
| 5 | Il sensore non viene creato |

##### Scenario 16.5: Timeout durante la creazione del sensore

| Scenario S16.5 | Timeout durante la creazione del sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition  | I dati inseriti nel modulo sono validi |
| Post condition | Il sistema restituisce un errore e il sensore non viene creato |
| Step# | Description |
| 1 | L’utente conferma la creazione del sensore |
| 2 | Il sistema invia i dati al backend per creare il sensore |
| 3 | Il backend non risponde entro il tempo limite |
| 4 | Il sistema mostra un messaggio: “Timeout durante la creazione del sensore” |
| 5 | Il sensore non viene creato |

---

### UC17: Visualizzazione Dettagli del Sensore

| Actors Involved  | Viewer, Operator, Admin |
| :--------------: | :------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un sensore dalla lista |
| Post condition | Il sistema visualizza i dettagli del sensore o restituisce un errore |
| Nominal Scenario | Scenario 17.1 |
| Exceptions | Scenario 17.2, Scenario 17.3, Scenario 17.4 |

##### Scenario 17.1: Visualizzazione corretta dei dettagli del sensore

| Scenario S17.1 | Visualizzazione corretta dei dettagli del sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un sensore dalla lista |
| Post condition |L'utente visualizza correttamente le informazioni |
| Step# | Description |
| 1 | L’utente seleziona un sensore dalla lista dei sensori |
| 2 | Il sistema verifica l’esistenza del sensore |
| 3 | Il sistema restituisce le informazioni associate |
| 4 | L'utente visualizza i dati |

##### Scenario 17.2: Sensore non trovato

| Scenario S17.2 | Sensore non trovato |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un sensore dalla lista |
| Post condition | Il sistema restituisce un errore e non mostra i dettagli del sensore |
| Step# | Description |
| 1 | L’utente seleziona un sensore dalla lista dei sensori |
| 2 | Il sistema verifica l’esistenza del sensore |
| 3 | Il sensore non esiste (es. è stato eliminato) |
| 4 | Il sistema restituisce un messaggio: “Sensore non trovato” |
| 5 | I dettagli del sensore non vengono visualizzati |

##### Scenario 17.3: Errore nella richiesta dei dati del sensore

| Scenario S17.3 | Errore nella richiesta dei dati del sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente seleziona un sensore esistente |
| Post condition | I dettagli del sensore non vengono visualizzati |
| Step# | Description |
| 1 | L’utente seleziona un sensore dalla lista |
| 2 | Il sistema tenta di recuperare i dettagli del sensore |
| 3 | Si verifica un errore durante la comunicazione con il database |
| 4 | Il sistema restituisce un messaggio: “Errore nel recupero dei dati del sensore” |
| 5 | I dettagli non vengono mostrati |

##### Scenario 17.4: Timeout durante il recupero dei dettagli

| Scenario S17.4 | Timeout durante il recupero dei dettagli |
| :------------: | :------------------------------------------------------------------------: |
| Precondition  | L’utente seleziona un sensore esistente |
| Post condition | I dettagli del sensore non vengono mostrati |
| Step# | Description |
| 1 | L’utente seleziona un sensore dalla lista |
| 2 | Il sistema invia una richiesta per ottenere i dettagli del sensore |
| 3 | La risposta del database impiega troppo tempo |
| 4 | Il sistema restituisce un messaggio: “Timeout nel recupero dei dati del sensore” |
| 5 | I dettagli non vengono visualizzati |

---

### UC18: Modifica del Sensore

| Actors Involved  | Operator, Admin |
| :--------------: | :------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un sensore esistente e ha aperto il modulo di modifica |
| Post condition | Il sistema salva la modifica del sensore o restituisce un errore |
| Nominal Scenario | Scenario 18.1 |
| Exceptions | Scenario 18.2, Scenario 18.3, Scenario 18.4, Scenario 18.5 |

##### Scenario 18.1: Modifica corretta del sensore

| Scenario S18.1 | Modifica corretta del sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente seleziona un sensore e apre il modulo di modifica |
| Post condition | Il sensore viene aggiornato |
| Step# | Description |
| 1 | L’utente modifica i dati nel modulo di modifica del sensore |
| 2 | Il sistema verifica la validità dei dati inseriti |
| 3 | Il sistema salva le modifiche |
| 4 | L'utente riceve conferma dell'aggiornamento |

##### Scenario 18.2: Dati non validi durante la modifica del sensore

| Scenario S18.2 | Dati non validi durante la modifica del sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente seleziona un sensore e apre il modulo di modifica |
| Post condition | Il sensore non viene aggiornato e il sistema mostra un errore |
| Step# | Description |
| 1 | L’utente modifica i dati nel modulo di modifica del sensore |
| 2 | Il sistema verifica la validità dei dati inseriti |
| 3 | I dati modificati non sono validi (ad esempio, formato errato o campi obbligatori mancanti) |
| 4 | Il sistema restituisce un messaggio: “I dati non sono validi” |
| 5 | Il sensore non viene modificato |

##### Scenario 18.3: Errore durante il salvataggio della modifica del sensore

| Scenario S18.3 | Errore durante il salvataggio della modifica del sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Il sensore esiste e i dati modificati sono validi |
| Post condition | Il sensore non viene aggiornato e il sistema mostra un errore |
| Step# | Description |
| 1 | L’utente conferma la modifica del sensore |
| 2 | Il sistema tenta di salvare la modifica nel database |
| 3 | Si verifica un errore durante il salvataggio (errore di database o rete) |
| 4 | Il sistema restituisce un messaggio: “Errore durante il salvataggio delle modifiche” |
| 5 | La modifica non viene salvata |

##### Scenario 18.4: Il sensore non viene modificato

| Scenario S18.4 | Il sensore non viene modificato |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Il sensore esiste e i dati sono validi |
| Post condition | Il sensore non viene modificato e il sistema mostra un errore |
| Step# | Description |
| 1 | L’utente seleziona un sensore da modificare |
| 2 | L’utente modifica i dati nel modulo |
| 3 | Il sistema tenta di salvare la modifica |
| 4 | Il sistema non riesce a salvare la modifica per un motivo sconosciuto |
| 5 | Il sistema restituisce un messaggio: “Il sensore non è stato modificato” |

##### Scenario 18.5: Timeout durante il salvataggio delle modifiche

| Scenario S18.5 | Timeout durante il salvataggio delle modifiche |
| :------------: | :------------------------------------------------------------------------: |
| Precondition  | L’utente ha inserito dati validi nel modulo di modifica |
| Post condition | Le modifiche non vengono salvate e il sistema mostra un errore |
| Step# | Description |
| 1 | L’utente conferma le modifiche al sensore |
| 2 | Il sistema tenta di salvare i dati nel database |
| 3 | Il salvataggio impiega troppo tempo e scade il timeout |
| 4 | Il sistema mostra un messaggio: “Timeout nel salvataggio delle modifiche” |
| 5 | Le modifiche non vengono salvate |

---

### UC19: Rimozione del Sensore

| Actors Involved  | Operator, Admin |
| :--------------: | :------------------------------------------------------------------: |
| Precondition | L’utente ha selezionato un sensore da eliminare |
| Post condition | Il sistema rimuove il sensore o restituisce un errore |
| Nominal Scenario | Scenario 19.1 |
| Exceptions | Scenario 19.2, Scenario 19.3, Scenario 19.4 |

##### Scenario 19.1: Il sensore viene eliminato correttamente

| Scenario S19.1 | Il sensore viene eliminato correttamente |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente seleziona un sensore già rimosso |
| Post condition | Il sistema elimina il sensore |
| Step# | Description |
| 1 | L’utente seleziona un sensore dalla lista per eliminarlo |
| 2 | Il sistema verifica se il sensore esiste |
| 3 | Il sistema elimina il sensore e conferma l’operazione |

##### Scenario 19.2: Il sensore è già stato eliminato

| Scenario S19.2 | Il sensore è già stato eliminato |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L’utente seleziona un sensore già rimosso |
| Post condition | Il sistema mostra un errore e non elimina il sensore |
| Step# | Description |
| 1 | L’utente seleziona un sensore dalla lista per eliminarlo |
| 2 | Il sistema verifica se il sensore esiste |
| 3 | Il sensore è già stato eliminato |
| 4 | Il sistema restituisce un messaggio: “Il sensore è già stato eliminato” |
| 5 | Nessuna eliminazione viene effettuata |

##### Scenario 19.3: Errore durante la rimozione del sensore

| Scenario S19.3 | Errore durante la rimozione del sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Il sensore esiste e l’utente ha i permessi per eliminarlo |
| Post condition | Il sensore non viene eliminato e viene mostrato un errore |
| Step# | Description |
| 1 | L’utente seleziona un sensore da eliminare |
| 2 | Il sistema tenta di rimuovere il sensore dal database |
| 3 | Si verifica un errore durante il salvataggio della rimozione (es. errore di connessione al database) |
| 4 | Il sistema restituisce un errore: “Impossibile eliminare il sensore” |
| 5 | Il sensore resta nel sistema |

##### Scenario 19.4: Timeout durante la rimozione del sensore

| Scenario S19.4 | Timeout durante la rimozione del sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition  | Il sensore esiste ed è selezionato per l’eliminazione |
| Post condition | Il sensore non viene eliminato e viene mostrato un errore |
| Step# | Description |
| 1 | L’utente conferma la rimozione del sensore |
| 2 | Il sistema invia una richiesta per rimuovere il sensore dal database |
| 3 | Il sistema attende ma la risposta non arriva entro il tempo previsto |
| 4 | Il sistema mostra un messaggio: “Timeout durante la rimozione del sensore” |
| 5 | Il sensore resta nel sistema |

---

### UC20: Restituzione di misure per un set di sensori di una specifica rete

| Actors Involved  |  Admin, Operator, Viewer                                       |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | L'utente è autenticato |
|  Post condition  | Il sistema restituisce le misure   |
| Nominal Scenario | Scenario 20.1          |
|     Variants     | Scenario 20.3, Scenario 20.4, Scenario 20.5 |
|    Exceptions    | Scenario 20.6, Scenario 20.7, Scenario 20.2 |

##### Scenario 20.1: Il sistema restituisce correttamente le misure di una determinata rete

|  Scenario 20.1  |  Il sistema restituisce correttamente le misure di una determinata rete  |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente è autenticato |
| Post condition | Il sistema invia le misure  |
|     Step#      |                                Description                                 |
|  1  | L'utente specifica la rete contenente i sensori di interesse |
|  2  | Il sistema verifica la presenza della rete |
|  3  | L'utente specifica la lista dei sensori di cui vuole recuperare le misure |
|  4  | L'utente specifica l'intervallo di tempo contenente le misure |
|  5  | Il sistema invia le misure |

##### Scenario 20.2:  Rete non trovata

|  Scenario 20.2 |Rete non trovata |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente è autenticato |
| Post condition | Il sistema invia un messaggio di errore  |
|     Step#      |                                Description                                 |
|       1        | L'utente specifica la rete di cui vuole recuperare le misure |
|       2        | Il sistema verifica la presenza della rete |
|       3        | Il sistema non trova la rete |
|       4        | Il sistema invia un messaggio di errore |

##### Scenario 20.3: Lista dei sensori vuota

| Scenario 20.3  |                   Lista dei sensori vuota                                                                   |
| :------------: | :---------------------------------------------------------------------------: |
|  Precondition  |                 L'utente è autenticato                            |
| Post condition |      Il sistema invia le misure di tutti i sensori           |
|     Step#      |                                  Description                                      |
|       1        |  L'utente specifica la rete contenente i sensori di cui vuole recuperare le misure   |
|       2        |              Il sistema verifica la presenza della rete            |
|       3        |         L'utente non specifica la lista dei sensori                  |
|       4        | L'utente specifica l'intervallo di tempo contenente le misure che intende recuperare |
|       5        |       Il sistema invia le misure di tutti i sensori della rete  |

##### Scenario 20.4: Data d'inizio vuota

|  Scenario 20.4  |   Data d'inizio vuota |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente è autenticato |
| Post condition | Il sistema invia le misure a partire dalla prima data disponibile |
|     Step#      |                                Description                                 |
|  1  | L'utente specifica la rete contenente i sensori di interesse |
|  2  | Il sistema verifica la presenza della rete |
|  3  | L'utente specifica la lista dei sensori di cui vuole recuperare le misure |
|  4  | L'utente non specifica la data d'inizio |
|  5  | Il sistema invia le misure a partire dalla prima data disponibile |

##### Scenario 20.5: Data di fine vuota

|  Scenario 20.5  |  Data di fine vuota  |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente è autenticato |
| Post condition | Il sistema invia le misure fino all'ultima data disponibile|
|     Step#      |                                Description                                 |
|       1        | L'utente specifica la rete contenente i sensori di interesse |
|       2        | Il sistema verifica la presenza della rete |
|       3        | L'utente specifica la lista dei sensori di cui vuole recuperare le misure |
|       4        | L'utente non specifica la data di fine |
|       5        | Il sistema invia le misure fino all'ultima data disponibile |

##### Scenario 20.6: Utente non autorizzato

|  Scenario 20.6 |                           Utente non autorizzato                                                 |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente non ha un token valido |
| Post condition | Il sistema nega l'accesso e restituisce un messaggio di errore   |
|     Step#      |                                Description                                 |
|       1        | L'utente invia la richiesta di restituzione delle misure            |
|       2        |Il sistema verifica il token e rileva che il token non è valido   |
|       3        | Il sistema restituisce messaggio di Accesso Negato   |

##### Scenario 20.7: Errore interno del sistema

| Scenario 20.7  |                   Errore interno del sistema                                       |
| :------------: | :------------------------------------------------------: |
|  Precondition  |                  L'utente è autenticato                  |
| Post condition |         Il sistema invia un messaggio di errore          |
|     Step#      |                       Description                        |
|       1        | L'utente invia la richiesta di restituzione delle misure |
|       2        |       Il sistema ha un problema interno nel server       |
|       3        |         Il sistema invia un messaggio di errore          |

---

### UC21: Restituzione solo statistiche per un set di sensori di una specifica rete
| Actors Involved  |  Admin, Operator, Viewer                        |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | L'utente è autenticato |
|  Post condition  | Il sistema restituisce le statistiche   |
| Nominal Scenario | Scenario 21.1          |
|     Variants     | Scenario 21.3, Scenario 21.4, Scenario 21.5 |
|    Exceptions    | Scenario 21.2, Scenario 21.6, Scenario 21.7     |

##### Scenario 21.1: Il sistema restituisce correttamente le statistiche di una specifica rete

|  Scenario 21.1  |  Il sistema restituisce correttamente le statistiche di una specifica rete | 
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente è autenticato |
| Post condition | Il sistema invia le statistiche |
|     Step#      |                                Description                                 |
|  1  | L'utente specifica la rete contenente i sensori di interesse |
|  2  | Il sistema verifica la presenza della rete |
|  3  | L'utente specifica la lista dei sensori di cui vuole recuperare le statistiche |
|  4  | L'utente specifica l'intervallo di tempo contenente le statistiche|
|  5  | Il sistema invia le statistiche |

##### Scenario 21.2: Rete non trovata

|  Scenario 21.2  | Rete non trovata  |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente è autenticato |
| Post condition | Il sistema invia un messaggio di errore  |
|     Step#      |                                Description                                 |
|       1        | L'utente specifica la rete di cui vuole recuperare le statistiche|
|       2        | Il sistema verifica la presenza della rete |
|       3        | Il sistema non trova la rete |
|       4        | Il sistema invia un messaggio di errore |

##### Scenario 21.3: Lista dei sensori vuota

|  Scenario 21.3  |  Lista dei sensori vuota  |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente è autenticato |
| Post condition | Il sistema invia le statistiche di tutti i sensori  |
|     Step#      |                                Description                                 |
|       1        | L'utente specifica la rete contenente i sensori di interesse|
|       2        | Il sistema verifica la presenza della rete |
|       3        | L'utente non specifica la lista dei sensori |
|       4        | L'utente specifica l'intervallo di tempo contenente le statistiche che intende recuperare |
|       5        | Il sistema invia le statistiche di tutti i sensori della rete |

##### Scenario 21.4: Data d'inizio vuota

|  Scenario 21.4  |  Data d'inizio vuota  |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente è autenticato |
| Post condition | Il sistema invia le statistiche a partire dalla prima data disponibile |
|     Step#      |                                Description                                 |
|       1        | L'utente specifica la rete contenente i sensori di interesse |
|       2        | Il sistema verifica la presenza della rete |
|       3        | L'utente specifica la lista dei sensori di cui vuole recuperare le statistiche |
|       4        | L'utente non specifica la data d'inizio |
|       5        | Il sistema invia le statistiche a partire dalla prima data disponibile |

##### Scenario 21.5: Data di fine vuota

|  Scenario 21.5  |   Data di fine vuota |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente è autenticato |
| Post condition | Il sistema invia le statistiche fino all'ultima data disponibile |
|     Step#      |                                Description                                 |
|       1        | L'utente specifica la rete contenente i sensori di interesse|
|       2        | Il sistema verifica la presenza della rete |
|       3        | L'utente specifica la lista dei sensori di cui vuole recuperare le statistiche |
|       4        | L'utente non specifica la data di fine |
|       5        | Il sistema invia le statistiche fino all'ultima data disponibile |

##### Scenario 21.6: Utente non autorizzato

|  Scenario 21.6 |                    Utente non autorizzato                                                        |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | L'utente non ha un token valido |
| Post condition | Il sistema nega l'accesso e restituisce un messaggio di errore   |
|     Step#      |                                Description                                 |
|       1        | L'utente invia la richiesta di restituzione delle statistiche      |
|       2        |Il sistema verifica il token e rileva che il token non è valido    |
|       3        | Il sistema restituisce messaggio di Accesso Negato   |

##### Scenario 21.7: Errore interno del sistema

| Scenario 21.7  |                 Errore interno del sistema                                              |
| :------------: | :-----------------------------------------------------------: |
|  Precondition  |                    L'utente è autenticato                     |
| Post condition |            Il sistema invia un messaggio di errore            |
|     Step#      |                          Description                          |
|       1        | L'utente invia la richiesta di restituzione delle statistiche |
|       2        |         Il sistema ha un problema interno nel server          |
|       3        |            Il sistema invia un messaggio di errore            |

---

### UC22: Visualizza misurazioni di un sensore

| Actors Involved  | Admin, Operator, Viewer |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente ha effettuato correttamente il login |
| Post condition   | L'utente ha visualizzato un insieme di misurazioni associate a un sensore specifico |
| Nominal Scenario | Scenario 22.1 |
| Variants         | Scenario 22.2 |
| Exceptions       | Scenario 22.3, Scenario 22.4, Scenario 22.5 |

#### Scenario 22.1: L'utente visualizza tutte le misurazioni di un sensore

| Scenario 22.1 | L'utente visualizza tutte le misurazioni di un sensore specifico |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | Il sensore esiste nel sistema |
| Post condition | Le misurazioni associate al sensore vengono restituite |
| Step# | Description |
| 1 | L'utente accede alla sezione "Misurazioni" di un sensore specifico |
| 2 | Il sistema recupera tutte le misurazioni associate al sensore |
| 3 | Il sistema restituisce le misurazioni in formato strutturato (in UTC) |
| 4 | L'utente esamina i dati visualizzati |

#### Scenario 22.2: L'utente filtra le misurazioni per intervallo temporale

| Scenario 22.2 | L'utente richiede le misurazioni di un sensore in un intervallo di tempo |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | Il sensore esiste nel sistema |
| Post condition | Le misurazioni filtrate per intervallo vengono restituite |
| Step# | Description |
| 1 | L'utente accede alla sezione "Misurazioni" di un sensore specifico |
| 2 | L'utente specifica `startDate` e/o `endDate` nella richiesta |
| 3 | Il sistema applica i filtri temporali |
| 4 | Il sistema restituisce solo le misure comprese nell’intervallo richiesto |
| 5 | L'utente visualizza i dati ottenuti |

#### Scenario 22.3: Sensore non trovato

| Scenario 22.3 | L'utente tenta di visualizzare misurazioni di un sensore inesistente |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | Il sistema segnala che il sensore non esiste |
| Step# | Description |
| 1 | L'utente sceglie un sensore per visualizzarne le misurazioni associate |
| 2 | Il sistema cerca il sensore nel database |
| 3 | Il sistema non trova il sensore e restituisce un errore "not found" |

#### Scenario 22.4: Errore di autenticazione: token non valido

| Scenario 22.4 | Errore di autenticazione: token non valido durante la visualizzazione delle misurazioni |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente ha effettuato il login ma il token ha un formato non valido |
| Post condition | Il sistema rifiuta la richiesta di accesso ai dati e restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente sceglie un sensore per visualizzarne le misurazioni associate |
| 2 | Il sistema verifica il token di autenticazione |
| 3 | Il sistema rileva che il formato del token è non valido |
| 4 | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 5 | L'utente non visualizza le misurazioni richieste |

#### Scenario 22.5: Errore interno del server durante il recupero delle misurazioni

| Scenario 22.5 | Errore interno del server durante il recupero delle misurazioni |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente è autenticato correttamente |
| Post condition | Le misurazioni non vengono mostrate e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente accede alla sezione "Misurazioni" di un sensore |
| 2 | Il sistema tenta di recuperare i dati dal database |
| 3 | Si verifica un errore interno nel server |
| 4 | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 5 | L'utente visualizza il messaggio di errore |

---

### UC23: Visualizza statistiche di un sensore

| Actors Involved  | Admin, Operator, Viewer |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente ha effettuato correttamente il login |
| Post condition   | L'utente ha visualizzato le statistiche relative a un sensore specifico |
| Nominal Scenario | Scenario 23.1 |
| Variants         | Scenario 23.2 |
| Exceptions       | Scenario 23.3, Scenario 23.4, Scenario 23.5 |

#### Scenario 23.1: L'utente visualizza le statistiche complete di un sensore

| Scenario 23.1 | L'utente visualizza statistiche (media, varianza, soglie) di un sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | Il sensore esiste nel sistema |
| Post condition | Le statistiche vengono visualizzate correttamente |
| Step# | Description |
| 1 | L'utente accede alla sezione "Statistiche" di un sensore |
| 2 | Il sistema calcola le statistiche sui dati registrati |
| 3 | Il sistema restituisce: media, varianza, soglie |
| 4 | L'utente visualizza le statistiche ottenute |

#### Scenario 23.2: L'utente visualizza statistiche in un intervallo di tempo

| Scenario 23.2 | L'utente richiede le statistiche relative a un intervallo |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | Il sensore esiste nel sistema |
| Post condition | Le statistiche vengono calcolate sull’intervallo indicato |
| Step# | Description |
| 1 | L'utente accede alla sezione "Statistiche" di un sensore |
| 2 | L'utente specifica un intervallo temporale (`startDate`, `endDate`) |
| 3 | Il sistema filtra le misurazioni del sensore in quell’intervallo |
| 4 | Il sistema calcola media, varianza e soglie relative |
| 5 | Il sistema mostra i risultati all’utente |

#### Scenario 23.3: Sensore non trovato

| Scenario 23.3 | L'utente richiede statistiche per un sensore inesistente |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | Il sistema segnala che il sensore non è stato trovato |
| Step# | Description |
| 1 | L'utente sceglie un sensore per visualizzarne le statistiche associate |
| 2 | Il sistema cerca il sensore nel database |
| 3 | Il sistema non trova il sensore e restituisce un errore "not found" |

#### Scenario 23.4: Errore di autenticazione: token non valido

| Scenario 23.4 | Errore di autenticazione: token non valido durante la visualizzazione delle statistiche |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente ha effettuato il login ma il token ha un formato non valido |
| Post condition | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente invia una richiesta per ottenere le statistiche di un sensore |
| 2 | Il sistema verifica il token di autenticazione |
| 3 | Il sistema rileva che il formato del token è non valido |
| 4 | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 5 | Le statistiche non vengono fornite |

#### Scenario 23.5: Errore interno del server durante il calcolo delle statistiche

| Scenario 23.5 | Errore interno del server durante il calcolo delle statistiche |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente è autenticato correttamente |
| Post condition | Le statistiche non vengono visualizzate e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1 | L'utente accede alla sezione "Statistiche" di un sensore |
| 2 | Il sistema tenta di calcolare le statistiche richieste |
| 3 | Si verifica un errore interno nel server |
| 4 | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 5 | L'utente visualizza il messaggio di errore |

---

### UC24: Visualizza misure anomale (outliers) in una rete

| Actors Involved  | Admin, Operator, Viewer |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente ha effettuato correttamente il login |
| Post condition   | L'utente ha visualizzato i valori anomali di un set di sensori in una rete specifica |
| Nominal Scenario | Scenario 24.1 |
| Variants         | Scenario 24.2 |
| Exceptions       | Scenario 24.3, Scenario 24.4, Scenario 24.5 |

#### Scenario 24.1: L'utente visualizza tutte le misure anomale di una rete

| Scenario 24.1 | L'utente visualizza tutte le misure `isOutlier: true` dei sensori di una rete |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | La rete esiste nel sistema |
| Post condition | L'utente visualizza le misure anomale aggregate per sensore |
| Step# | Description |
| 1 | L'utente accede alla sezione "Outliers" della rete |
| 2 | Il sistema recupera le misure `isOutlier: true` da tutti i sensori della rete |
| 3 | Il sistema restituisce la lista di misure anomale per ciascun sensore |
| 4 | L'utente visualizza i dati ottenuti |

#### Scenario 24.2: L'utente visualizza outliers filtrati per intervallo e sensori

| Scenario 24.2 | L'utente visualizza misure anomale specificando un intervallo temporale e/o sensori |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | La rete esiste nel sistema |
| Post condition | Le misure anomale filtrate vengono visualizzate |
| Step# | Description |
| 1 | L'utente accede alla sezione "Outliers" di una rete |
| 2 | L'utente inserisce `startDate`, `endDate` e/o una lista di `sensorMacs` |
| 3 | Il sistema filtra le misure `isOutlier: true` in base ai parametri forniti |
| 4 | Il sistema restituisce i dati anomali |
| 5 | L'utente visualizza i risultati |

#### Scenario 24.3: Rete non trovata

| Scenario 24.3 | L'utente richiede misure anomale per una rete inesistente |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | Il sistema segnala che la rete non è stata trovata |
| Step# | Description |
| 1 | L'utente seleziona una rete per consultarne i dati anomali |
| 2 | Il sistema cerca la rete nel database |
| 3 | Il sistema restituisce errore "not found" |

#### Scenario 24.4: Errore di autenticazione: token non valido

| Scenario 24.4 | L'utente invia la richiesta con un token non valido |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Il token fornito non è valido |
| Post condition | Il sistema blocca la richiesta e mostra un messaggio di errore |
| Step# | Description |
| 1 | L'utente invia la richiesta di outliers di rete |
| 2 | Il sistema controlla il token di autenticazione |
| 3 | Il sistema rileva un formato errato del token |
| 4 | Il sistema restituisce: "Unauthorized: invalid token format" |

#### Scenario 24.5: Errore interno del server

| Scenario 24.5 | Si verifica un errore interno durante il recupero dei dati anomali |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | Le misure non vengono restituite e viene mostrato un errore |
| Step# | Description |
| 1 | L'utente richiede i dati anomali di una rete |
| 2 | Il sistema tenta di elaborare la richiesta |
| 3 | Si verifica un errore interno nel server |
| 4 | Il sistema restituisce: "Errore interno del server" |

---

### UC25: Memorizzare le misurazioni di un sensore

| Attori coinvolti  | Admin, Operator, Viewer |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente è autenticato |
| Post condition   | Il sistema memorizza le misurazioni inserite dall'utente |
| Scenario Nominale | Scenario 25.1 |
| Varianti         |  |
| Eccezioni       | Scenario 25.2, Scenario 25.3, Scenario 25.4, Scenario 25.5|

#### Scenario 25.1: Utente inserisce correttamente le misurazioni

|Scenario 25.1 |Utente inserisce correttamente le misurazioni |
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato |
| Post condition   | Il sistema memorizza la nuova misurazione |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Misurazioni' |
| 2   | Il sistema restituisce la sezione relativa alle misurazioni|
| 3   | L'utente clicca sul pulsante "Inserisci Misurazioni" e inserisce l'id del network, l'id del gateway, l'id del sensore e le informazioni relative alla misurazione |
| 4   | Il sistema verifica che i dati inseriti siano corretti, li inserisce nel database e restituisce un messaggio di conferma|
| 5   | L'utente visualizza il messaggio |

#### Scenario 25.2: Errore: dati inseriti non corretti

|Scenario 25.2 |Errore: dati inseriti non corretti |
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato |
| Post condition   | Il sistema non memorizza la nuova misurazione |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Misurazioni' |
| 2   | Il sistema restituisce la sezione relativa alle misurazioni|
| 3   | L'utente clicca sul pulsante "Inserisci Misurazioni" e inserisce l'id del network, l'id del gateway, l'id del sensore e le informazioni relative alla misurazione |
| 4   | Il sistema verifica i dati inseriti, si accorge che non sono correttie restituisce un messaggio di errore|
| 5   | L'utente visualizza il messaggio di errore |

#### Scenario 25.3: Errore di autenticazione: token non valido

|Scenario 25.3 |Errore di autenticazione: token non valido|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato (ma il token ha un formato non valido) |
| Post condition    | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Misurazioni' |
| 2   | Il sistema restituisce la sezione relativa alle misurazioni|
| 3   | L'utente clicca sul pulsante "Inserisci Misurazioni" e inserisce l'id del network, l'id del gateway, l'id del sensore e le informazioni relative alla misurazione |
| 4   | Il sistema verifica il token di autenticazione |
| 5   | Il sistema rileva che il formato del token è non valido |
| 6   | Il sistema restituisce un messaggio di errore: "Unauthorized: invalid token format" |
| 7   | L'utente non riesce a inserire la misurazione richiesta |

#### Scenario 25.4: Errore di autorizzazione: privilegi insufficienti

|Scenario 25.4 |Errore di autorizzazione: privilegi insufficienti|
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente (ma è un Viewer) |
| Post condition    | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Misurazioni' |
| 2   | Il sistema restituisce la sezione relativa alle misurazioni|
| 3   | L'utente clicca sul pulsante "Inserisci Misurazioni" e inserisce l'id del network, l'id del gateway, l'id del sensore e le informazioni relative alla misurazione |
| 4   | Il sistema rileva che l'utente non dispone dei diritti necessari per aggiungere una misurazione |
| 5   | Il sistema restituisce un messaggio di errore: "Forbidden: insufficient rights" |
| 6   | L'utente visualizza il messaggio di errore |

#### Scenario 25.5: Errore: Network/Gateway/Sensore non trovato

|Scenario 25.5 |Errore: Network/Gateway/Sensore non trovato |
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato |
| Post condition   | Il sistema blocca la richiesta e restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Misurazioni' |
| 2   | Il sistema restituisce la sezione relativa alle misurazioni|
| 3   | L'utente clicca sul pulsante "Inserisci Misurazioni" e inserisce l'id del network, l'id del gateway, l'id del sensore e le informazioni relative alla misurazione |
| 4   | Il sistema verifica che esista un Network con il codice inserito, un Gateway con l'id inserito e un sensore con l'id inserito, non trova uno dei tre e restituisce un messaggio di errore|
| 5   | L'utente visualizza il messaggio di errore "Network/Gateway/Sensore non trovato" |

#### Scenario 25.6: Errore interno del server

|Scenario 25.6 |Errore interno del server |
| :------------: | :------------------------------------------------------------------------: |
| Pre condition     | L'utente è autenticato correttamente |
| Post condition   | La misurazione non viene aggiunta e il sistema restituisce un messaggio di errore |
| Step# | Description |
| 1   | L'utente clicca sul pulsante 'Misurazioni' |
| 2   | Il sistema restituisce la sezione relativa alle misurazioni|
| 3   | L'utente clicca sul pulsante "Inserisci Misurazioni" e inserisce l'id del network, l'id del gateway, l'id del sensore e le informazioni relative alla misurazione |
| 4   | Il sistema cerca di inserire le informazioni, ma si verifica un errore interno nel server|
| 5   | Il sistema restituisce un messaggio di errore: "Errore interno del server" |
| 6   | L'utente visualizza il messaggio di errore |

---

### UC26: Visualizza misure anomale (outliers) di un sensore

| Actors Involved  | Admin, Operator, Viewer |
| :------------: | :------------------------------------------------------------------------: |
| Precondition     | L'utente ha effettuato correttamente il login |
| Post condition   | L'utente ha visualizzato i valori anomali di un sensore specifico |
| Nominal Scenario | Scenario 26.1 |
| Variants         | Scenario 26.2 |
| Exceptions       | Scenario 26.3, Scenario 26.4, Scenario 26.5 |

#### Scenario 26.1: L'utente visualizza tutte le misure anomale di un sensore

| Scenario 26.1 | L'utente visualizza tutte le misure anomale di un sensore |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | Il sensore esiste nel sistema |
| Post condition | L'utente visualizza le misure con `isOutlier: true` |
| Step# | Description |
| 1 | L'utente accede alla sezione "Outliers" tra le statistiche di un sensore |
| 2 | Il sistema recupera tutte le misure etichettate come `isOutlier: true` |
| 3 | Il sistema restituisce la lista delle misure anomale con data e valore |
| 4 | L'utente visualizza i dati ottenuti |

#### Scenario 26.2: L'utente visualizza misure anomale in un intervallo di tempo

| Scenario 26.2 | L'utente visualizza misure anomale in un intervallo di tempo |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Precondition | Il sensore esiste nel sistema |
| Post condition | Le misure anomale nell’intervallo vengono visualizzate |
| Step# | Description |
| 1 | L'utente accede alla sezione "Outliers" tra le statistiche di un sensore |
| 2 | L'utente inserisce `startDate` e `endDate` |
| 3 | Il sistema filtra le misure `isOutlier: true` entro l’intervallo |
| 4 | Il sistema restituisce le misure anomale rilevate |
| 5 | L'utente visualizza i risultati |

#### Scenario 26.3: Sensore non trovato

| Scenario 26.3 |Sensore non trovato |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | Il sistema segnala che il sensore non è stato trovato |
| Step# | Description |
| 1 | L'utente seleziona un sensore per visualizzare i suoi outlier |
| 2 | Il sistema cerca il sensore nel database |
| 3 | Il sistema non trova il sensore e restituisce errore "not found" |

#### Scenario 26.4: Errore di autenticazione: token non valido

| Scenario 26.4 | Errore di autenticazione: token non valido |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | L'utente ha effettuato il login ma il token è malformato |
| Post condition | Il sistema blocca la richiesta e mostra un errore |
| Step# | Description |
| 1 | L'utente invia una richiesta di outliers |
| 2 | Il sistema verifica il token di autenticazione |
| 3 | Il sistema rileva che il token ha un formato non valido |
| 4 | Il sistema restituisce: "Unauthorized: invalid token format" |

#### Scenario 26.5: Errore interno del server

| Scenario 26.5 | Errore interno del server |
| :------------: | :------------------------------------------------------------------------: |
| Precondition | Utente autenticato |
| Post condition | Le misure non vengono restituite e viene mostrato un errore |
| Step# | Description |
| 1 | L'utente accede alla sezione "Outliers" tra le statistiche del sensore |
| 2 | Il sistema tenta di elaborare la richiesta |
| 3 | Si verifica un errore interno nel server |
| 4 | Il sistema restituisce: "Errore interno del server" |


# Glossary
<!--
\<use UML class diagram to define important terms, or concepts in the domain of the application, and their relationships>

\<concepts must be used consistently all over the document, ex in use cases, requirements etc>
-->

I gateways e i sensori sono elementi fisici che non ricadono quindi all'interno della struttura software 
del sistema GeoControl. 
Questi ultimi sono comunque stati inseriti all'interno del glossario in quanto in questo caso si fa 
riferimento alla loro controparte logica. 
L'applicativo deve essere in grado di organizzare logicamente la rete di gateways e sensori in networks 
in modo tale che i vari utenti abbiano una visione complessiva del sistema.
Gli utenti interagiscono quindi con il sistema per l'organizzazione logica di questi dispositivi e per la
visualizzazione di misurazioni e statistiche.


```plantuml

' CLASSI PRINCIPALI

class GeoControl {
  ' Sistema centrale
}
note right of GeoControl
Sistema centrale che gestisce utenti, reti,
dispositivi e dati di monitoraggio.
end note

class Network {
  - code: String
  - name: String
  - description: String
}
note right of Network
Raggruppamento logico di dispositivi, 
identificato da un codice alfanumerico. 
Può rappresentare una zona geografica 
di monitoraggio.
end note

class Gateway {
  - macAddress: String
  - name: String
  - description: String
}
note right of Gateway
Riferimento logico ad un dispositivo fisico 
connesso in rete, raccoglie dati da sensori
collegati tramite interfaccia seriale.
end note

class Sensor {
  - macAddress: String
  - name: String
  - description: String
  - variable: String
  - unit: String
}
note right of Sensor
Riferimento logico ad un dispositivo
fisico che misura una variabile fisica, 
e invia i dati al proprio gateway.
end note

class Measurement {
  - createdAt: DateTime
  - value: Float
  - isOutlier: Boolean
}
note right of Measurement
Dati generati dai sensori
end note

class Stats {
  - startDate: DateTime
  - endDate: DateTime
  - mean: Float
  - variance: Float
  - upperThreshold: Float
  - lowerThreshold: Float
}
note right of Stats
Statistiche calcolate su
un set di misure di un sensore
end note

class User {
  - username: String
  - password: String
}
note right of User
Utente del sistema che interagisce con il sistema GeoControl
per l'organizzazione di networks, gateways e sensors.
Ci sono 3 ruoli possibili ognuno diritti differenti
end note

class Admin


class Operator


class Viewer


User <|-- Admin
User <|-- Operator
User <|-- Viewer

' RELAZIONI TRA CLASSI

GeoControl "1" --> "1..*" Network : organizza
GeoControl "1" -- "1..*" User : gestisce

Network "1" --> "0..*" Gateway : contiene
Gateway "1" --> "0..*" Sensor : contiene
Sensor "1" --> "0..*" Measurement : genera
Sensor "1" --> "0..*" Stats : ha

```

## UML GeoControl

```plaintext
GeoControl "1" --> "0..*" Network : organizza
```
Ogni istanza di **GeoControl** può essere associata a **zero o più Network**.  
Questo consente configurazioni temporanee in cui il sistema è attivo ma nessuna rete è ancora stata configurata.

```plaintext
GeoControl "1" -- "1..*" User : gestisce
```
Ogni **GeoControl** gestisce almeno un **User**, garantendo che il sistema abbia sempre almeno un utente amministrativo.

---

## Network

```plaintext
Network "1" --> "1..*" Gateway : contiene
```
Ogni **Network** contiene almeno un **Gateway**, presupponendo che una rete senza Gateway non abbia utilità operativa.  
*(Nota: se vuoi supportare reti vuote in fase di configurazione, considera `0..*`)*

---

## Gateway

```plaintext
Gateway "1" --> "0..*" Sensor : contiene
```
Ogni **Gateway** può contenere **zero o più Sensor**.  
Questo consente la rappresentazione di Gateway temporaneamente privi di sensori, ad esempio durante la configurazione iniziale.

---

## Sensor

```plaintext
Sensor "1" --> "0..*" Measurement : genera
```
Un **Sensor** può generare **nessuna o molte Measurement**, a seconda della sua attività.

```plaintext
Sensor "1" --> "0..*" Stats : ha
```
Ogni **Sensor** può avere **zero o più Stats**, che rappresentano statistiche calcolate su **diversi archi temporali** (es. media giornaliera, settimanale, mensile, ecc.).


# System Design

<!--
\<describe here system design>
\<must be consistent with Context diagram>
-->
Il sistema software è composto da due principali componenti: un back-end (server), che gestisce la logica
applicativa e la comunicazione con le entità esterne, e un front-end (client), che costituisce 
l’interfaccia attraverso cui gli utenti interagiscono con il sistema.

Le altre componenti, come i gateway e dispositivi simili, non rientrano tra gli elementi da modellare, 
poiché rappresentano entità esterne. Questi dispositivi comunicano con il sistema attraverso protocolli e
tecnologie già definiti e consolidati, considerati come dato di fatto. Di conseguenza, non sono soggetti 
a modifiche da parte della software house incaricata dello sviluppo del sistema GeoControl.

```plantuml
class GeoControlSystem{

}

class Client{

}

class Server{

}

GeoControlSystem --|> Client
GeoControlSystem --|> Server
```
 


# Deployment Diagram
<!--
\<describe here deployment diagram >
-->

Il sistema è caratterizzato da una componente lato server che rappresenta il back-end dell'applicazione.
Questa parte si occupa della gestione della comunicazione con gateway, dell’amministrazione degli utenti 
e dell’esecuzione delle operazioni descritte nei paragrafi precedenti.
L'interfaccia utente è realizzata tramite una web application, che consente agli utenti di interagire con 
il sistema e svolgere le attività previste.
Non è necessario installare alcun software sui dispositivi client: l'accesso avviene direttamente tramite 
browser, utilizzando il protocollo HTTPS per garantire una comunicazione sicura.

```plantuml
node "Client Device\n[Browser / REST Tool]" as Client {

}

node "Gateway Device\n" as Gateway {
    artifact "Rest API" <<artifact>>
}

node "GeoControl Server" as Server {
    component "Web application" <<component>>
    database "Database" <<database>>
}

Client --> Server : HTTPS 
Gateway --> Server : HTTPS
```