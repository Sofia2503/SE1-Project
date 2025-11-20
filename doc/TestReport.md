# Test Report

<The goal of this document is to explain how the application was tested, detailing how the test cases were defined and what they cover>

# Contents

- [Test Report](#test-report)
- [Contents](#contents)
- [Dependency graph](#dependency-graph)
- [Integration approach](#integration-approach)
- [Tests](#tests)
- [Coverage](#coverage)
  - [Coverage of FR](#coverage-of-fr)
  - [Coverage white box](#coverage-white-box)

# Dependency graph

![Dependency graph](images/dependency_graph.png)

# Integration approach
    L'approccio che è stato adottato per la realizzazione dei test è stato un approccio di tipo bottom-up.
    In particolare l'approccio di integrazione per ogni modulo è stato il seguente:
    - Test del repository -> In tutti i casi è stato utilizzato TestDataSource per verificare il corretto funzionamento delle operazioni sul Database.
    - Test del controller -> Prima sono stati effettuati test isolati con mock delle dipendenze, per poi utilizzare i livelli sottostanti reali per verificarne la corretta integrazione.
    - Test delle route -> Verifica che le chiamate agli endpoint restituiscano i codici di stato corretti. 
    - test end-to-end -> Validazione dei flussi principali e delle dipendenze fra tutti i livelli del sistema.

# Tests

<in the table below list the test cases defined For each test report the object tested, the test level (API, integration, unit) and the technique used to define the test case (BB/ eq partitioning, BB/ boundary, WB/ statement coverage, etc)> <split the table if needed>

| Test case name | Object(s) tested | Test level | Technique used |
| :------------: | :--------------: | :--------: | :------------: |
|    TU1-TU8         |      UserRepository            |    Unit        |      WB statement/decision         |
|    TU9-TU12        |      UserController            |    Integration        |      WB statement decision          |
|    TUM9-TUM12,TUM14,TUM15      |      UserController            |    Integration        |      BB eq partitioning     |
|    TU9-TU12,TU14,TU15      |      UserController            |    Integration        |      BB eq partitioning          |
|    TUM13,TUM16      |      UserController            |    Integration        |      BB eq partitioning          |
|    TU13,TU16      |      UserController            |    Integration        |      BB eq partitioning          |
|    TUM17-TUM32      |      UserRoute            |    API        |      BB usage profiles          |
|    TUM33-TUM34      |      UserRoute/AuthService            |    API        |      WB statement/decision         |
|    TU17-TU31    |      UserRoute            |    API        |      BB usage profiles            |
|    TG1-TG23        |      GatewayRepository      |    Unit        |      WB statement/decision        |
|    TGM1-TGM6        |      GatewayController      |    Integration        |      WB statement/decision          |
|    TG24-TG46       |      GatewayController      |    Integration        |      WB statement/decision          |
|    TGM7-TGM26        |      GatewayRoute     |    API        |      BB usage profiles        |
|    TG47-TGM74        |      GatewayRoute     |    API        |      BB usage profiles          |
|    TAU1-TAU3        |      AuthController     |    Integration        |      BB eq partitioning          |
|    TAUM1-TAUM4        |      AuthController     |    Integration        |      BB eq partitioning          |
|    TAU4-TAU6        |      AuthRoutes     |    API        |      BB usage profiles          |
|    TAU7-TAU10        |      AuthRoutes     |    API        |      BB usage profiles          |
|    TNM1-TNM18        |      NetworkRoute     |    API        |      BB usage profiles          |
|    TN1-TN14        |      NetworkRepository    |    Unit        |      WB statement/decision          |
|    TN15-TN27       |      NetworkController      |    Integration        |      WB statement/decision          |
|    TN28-TN61        |      NetworkRoute     |    API        |      BB usage profiles          |
|    TM1-TM6        |      MeasurementsRepository     |    Unit        |      WB statement/decision     |
|    TM7-TM19       |      MeasurementsController     |    Integration        |      BB eq partitioning      |
|    TMM1-TMM47       |      MeasurementsRoutes     |    API        |      WB  path coverage   |
|    TM20-TM53       |      MeasurementsRoutes     |    API        |      BB usage profiles      |
| TS01, TS04, TS06, TS08, TS10              | SensorRepository | Unit | WB / statement coverage    |
| TS02–TS03, TS07, TS09, TS11, TS12–TS13, TS14–TS15, TS16 | SensorRepository | Unit | BB / equivalence class     |
| TS05                                           | SensorRepository | Unit | BB / boundary value        |
| TS17, TS19, TS21, TS23                         | sensorController | Integration | WB / statement coverage    |
| TS18, TS20, TS22, TS24, TS25, TS33–TS35, TS34  | sensorController | Integration | BB / equivalence class     |
| TS26, TS29–TS32, TS36                          | sensorController | Integration | WB / error handling        |
| TS27–TS28                                      | sensorController | Integration | BB / boundary value        |
| TS30–TS31                                      | sensorController | Integration | WB / decision coverage     |
| TS37, TS38, TS39, TS40                         | sensorRoutes | API | BB / equivalence partitioning   |
| TS41, TS54, TS59                               | sensorRoutes | API | BB / role-based access control  |
| TS42, TS43, TS46, TS51, TS61, TS62             | sensorRoutes | API | BB / conflict handling          |
| TS44, TS48                                     | sensorRoutes | API | BB / invalid input              |
| TS45, TS50, TS55                               | sensorRoutes | API | BB / missing resource           |
| TS49, TS53, TS58                               | sensorRoutes | API | BB / missing token              |
| TS47                                           | sensorRoutes | API | BB / valid update               |
| TS52                                           | sensorRoutes | API | BB / delete resource            |
| TS56, TS60                                     | sensorRoutes | API | BB / valid request              |
| TS57                                           | sensorRoutes | API | BB / valid creation             |
| TMS01, TMS07                                   | sensorController | Integration | BB / valid return          |
| TMS02, TMS18                                   | sensorController | Integration | BB / empty result handling |
| TMS03, TMS06, TMS12, TMS17                     | sensorController | Integration | BB / repository failure    |
| TMS04, TMS11, TMS16                            | sensorController | Integration | BB / method call verification |
| TMS05                                          | sensorController | Integration | BB / invalid input         |
| TMS08                                          | sensorController | Integration | BB / NotFoundError handling |
| TMS09, TMS10                                   | sensorController | Integration | BB / error string parsing  |
| TMS13, TMS14, TMS15                            | sensorController | Integration | BB / duplicate MAC error   |
| TMS21                                          | sensorController | Integration | BB / valid update          |
| TMS22                                          | sensorController | Integration | BB / valid deletion        |
| TMS23                                           | sensorRoutes | API  | BB / valid GET all         |
| TMS24, TMS31, TMS33, TMS34, TMS35, TMS40        | sensorRoutes | API  | BB / not found             |
| TMS25, TMS26, TMS28, TMS45, TMS49               | sensorRoutes | API  | BB / internal error        |
| TMS27, TMS30                                    | sensorRoutes | API  | BB / invalid input         |
| TMS29                                           | sensorRoutes | API  | BB / valid POST            |
| TMS32                                           | sensorRoutes | API  | BB / duplicate MAC error   |
| TMS36, TMS39, TMS42, TMS47                      | sensorRoutes | API  | BB / unauthorized          |
| TMS37, TMS43, TMS48                             | sensorRoutes | API  | BB / forbidden             |
| TMS38                                           | sensorRoutes | API  | BB / valid GET one         |
| TMS41                                           | sensorRoutes | API  | BB / valid PATCH           |
| TMS44                                           | sensorRoutes | API  | BB / conflict              |
| TMS46                                           | sensorRoutes | API  | BB / valid DELETE          |

# Coverage

## Coverage of FR

<Report in the following table the coverage of functional requirements and scenarios(from official requirements) >

| Functional Requirement or scenario | Test(s) |
| :--------------------------------: | :-----: |
|                FR1 Authentication                 |     14    |
|                FR1.1 Authenticate user                 |    14     |
|                FR2 Manage Users                |    59     |
|                FR2.1 Retrieve all users                 |     9    |
|                FR2.2 Create a new user                |    20     |
|                FR2.3 Retrieve a specific user                |   15     |
|                FR2.4 Delete a specific user                 |    15    |
|                FR3 Manage networks                |     79    |
|                FR3.1 Retrieve all networks | 13   |
|                FR3.2 Create a new network   | 17 |
|                FR3.3 Retrieve a specific network |  12   |
|                FR3.4 Update a network  | 23         |
|                FR3.5 Delete a specific network | 14  |
|                FR4 Manage Gateways                |     95    |
|                FR4.1 Retrieve all gateways of a network |     16  |
|                FR4.2 Create a new gateway for a network |    23   |
|                FR4.3 Retrieve a specific gateway |    15   |
|                FR4.4 Update a gateway  |   30    |
|                FR4.5 Delete a specific gateway |   11    |
|                FR5 Manage Sensors                |  105       |
| FR5.1 - Retrieve all sensors of a gateway                 | 15             |
| FR5.2 - Create a new sensor for a gateway                 | 27             |
| FR5.3 - Retrieve a specific sensor                        | 19             |
| FR5.4 - Update a sensor                                   | 26             |
| FR5.5 - Delete a specific sensor                          | 18             |
|                FR6 Manage Measurements                |     99    |
| FR6.1 Retrieve Measurements for a set of sensors of a specific network | 16 |
| FR6.2 Retrieve Statistics for a set of sensors of a specific network | 14 |
| FR6.3 Retrieve Outliers for a set of sensors of a specific network | 14 |
| FR6.4 Store Measurements for a specific sensor | 15 |
| FR6.5 Retrieve Measurements for a specific sensor | 17 |
| FR6.6 Retrieve Statistics for a specific sensor | 12 |
| FR6.5 Retrieve Outliers for a specific sensor | 11 |
| Altro        | 1 |



Screen:
![Test coverage](images/npm-test.png)