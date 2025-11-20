# Project Estimation

Date: 19/04/2025

Version: 1.5

# Estimation approach

Consider the GeoControl project as described in the swagger, assume that you are going to develop the project INDEPENDENT of the deadlines of the course, and from scratch

# Estimate by size

###

|                                                                                                         | Estimate |
| ------------------------------------------------------------------------------------------------------- | -------- |
| NC = Estimated number of classes to be developed                                                        |    10      |
| A = Estimated average size per class, in LOC                                                            |      150    |
| S = Estimated size of project, in LOC (= NC \* A)                                                       |       1500   |
| E = Estimated effort, in person hours (here use productivity 10 LOC per person hour)                    |     150     |
| C = Estimated cost, in euro (here use 1 person hour cost = 30 euro)                                     |   4,500€       |
| Estimated calendar time, in calendar weeks (Assume team of 4 people, 8 hours per day, 5 days per week ) |     ~1     |

# Estimate by product decomposition

###

| component name       | Estimated effort (person hours) |
| -------------------- | ------------------------------- |
| requirement document |                 75                |
| design document      |                 30                |
| code                 |                 90                |
| unit tests           |                 20                |
| api tests            |                 20                |
| management documents |                 20                |

# Estimate by activity decomposition

###

| Activity name | Estimated effort (person hours) |
| ------------- | ------------------------------- |
| **Requirement Document**| |
| &nbsp;Comprensione dei documenti di progetto | 3 |
| &nbsp;Stesura piano di lavoro | 6 |
| &nbsp;Identificazione del modello di business | 3 |
| &nbsp;Identificazione Stakeholders | 2 |
| &nbsp;Realizzazione Context Diagram | 6 |
| &nbsp;Identificazione requisiti funzionali | 6 |
| &nbsp;Identificazione requisiti non funzionali | 4 |
| &nbsp;Definizione use case diagram | 8 |
| &nbsp;Realizzazione scenari | 16 |
| &nbsp;Realizzazione glossario | 8 |
| &nbsp;Realizzazione system design | 4 |
| &nbsp;Realizzazione Deployment Diagram | 4 |
| &nbsp;Review documento dei requisiti | 5 |
| **Implementazione codice**| |
| &nbsp;Inizializzazione e configurazione codice da implementare | 10 |
| &nbsp;Implementazione e gestione entità principali | 30 |
| &nbsp;Gestione relazioni tra entità | 25 |
| &nbsp;Interfacciamento con Database | 20 |
| &nbsp;Integrazione del codice | 20 |
| &nbsp;Revisione codice | 15 |
| **Unit Test e API test**| |
| &nbsp;Pianificazione test | 6 |
| &nbsp;Scrittura unit test | 25 |
| &nbsp;Scrittura api test | 25 |
| &nbsp;Esecuzione test e verifica codice | 20 |

## Gantt diagram

<!-- Insert here Gantt chart with above activities -->
![gantt_char](images/gantt_chart.png)

# Summary

Report here the results of the three estimation approaches. The estimates may differ. Discuss here the possible reasons for the difference

|                                    | Estimated effort | Estimated duration |
| ---------------------------------- | ---------------- | ------------------ |
| estimate by size                   |      150 ph            | ~1          |
| estimate by product decomposition  |      255 ph            | ~1.6        |
| estimate by activity decomposition |      271 ph            | ~1.8        |

La stima per attività (271 ph) è più alta perché include: comprensione iniziale, test approfonditi e review.
