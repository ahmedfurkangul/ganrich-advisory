---
path: insights/dpp-registry-turkish-exporters-2026
title: DPP Registry 2026: What Turkish Exporters Should Prepare
description: The EU DPP Registry is live; batteries first on 18 Feb 2027. Who registers, when an eIDAS e-seal is needed, and what Turkish exporters should prepare.
h1: The EU DPP Registry is live: what Turkish exporters should prepare before 18 February 2027
---

The European Commission launched the Digital Product Passport Registry on 20 July 2026, with a testing environment. Operating rules are in Commission Implementing Regulation (EU) 2026/1778, adopted on 16 July, published in the Official Journal on 17 July, and in force from 6 August 2026 — the twentieth day after publication.

The Registry is not the passport. It stores unique identifiers and a limited set of registration data. Product information stays with the economic operator or a designated service provider. For Turkish exporters selling into the EU, the first binding use is the battery passport: from 18 February 2027, certain batteries placed on the market or put into service must have one, and the unique identifier must be uploaded to the Registry.

The duty to register sits with the economic operator that places the product on the EU market or puts it into service, typically the EU importer. This article is not legal advice.

## What went live in July 2026

Article 13 of the Ecodesign for Sustainable Products Regulation ((EU) 2024/1781) required the Commission to set up a digital registry by 19 July 2026, storing at least the unique identifiers, the commodity code of products intended for release for free circulation, and the unique identifiers for batteries referred to in Article 77(3) of the Batteries Regulation.

On 20 July 2026 the Commission announced that the Registry and a testing environment were operational (DG GROW news, 20 July). The Ministry of Trade reported the test environment the next day and, on 1 September, that the Registry was in use. Operators register through a secure web interface or an API (Art. 8(6) of 2026/1778) and can then download proof of registration, sealed by the Commission and available for 90 calendar days (Art. 9).

## Which products, and when

The implementing regulation applies to economic operators that place on the market, or put into service, products that already require a digital product passport and its registration (Art. 1(1)): products covered by future ESPR delegated acts, batteries under Article 77 of Regulation (EU) 2023/1542, and other Union acts that already point at the same registry. For this purpose, "digital product passport" includes the battery passport (Art. 2).

The first hard date is 18 February 2027. From that day, each light means of transport (LMT) battery, each industrial battery with a capacity greater than 2 kWh, and each electric vehicle battery placed on the market or put into service must have a battery passport (Art. 77(1) of 2023/1542), accessible through a QR code linked to a unique identifier attributed by the economic operator placing the battery on the market (Art. 77(3)).

The Commission's battery FAQ (September 2026) and the data-points guidance (version 4, 19 November 2026) state that carbon-footprint, recycled-content and due-diligence information will not yet be required in February 2027.

For other product groups an ESPR passport becomes mandatory only after a product-specific delegated act. As a rule, application begins at least 18 months after the delegated act enters into force. ESPR Article 4(4) allows earlier application in specified cases. The hub's timeline is expressly indicative (Commission DPP hub, accessed 30 November 2026). As of 30 November 2026 it still listed an iron and steel delegated act in the fourth quarter of 2026; we found no adopted act, so those dates remain assumptions, not deadlines. More on steel is in our [steel DPP article](/en/insights/steel-digital-product-passport-espr-turkiye).

The Registry is not the CBAM Registry and not the EUDR Information System. A [scope check](/en/decision-lab/eu-rule-scope-scanner) shows which rules apply to a given product.

## Who registers the passport

For ESPR products, the economic operator placing the product on the market or putting it into service uploads the identifiers (Art. 13(4) of 2024/1781; Art. 8(1) of 2026/1778). Only a verified economic operator may do so (Art. 4(3) of 2026/1778). The Commission's FAQ is explicit on the non-EU case (question 2.2): a non-EU operator can create an account and, after verification under Article 4, use the Registry — but for battery passports, registration has to be done by the economic operator that places the battery on the EU market.

Article 77(4) allows the operator placing the battery on the market to give written authorisation to any other operator to keep the information accurate, complete and up to date. The FAQ (question 2.1) says this may include a non-EU manufacturer, and that the authorisation does not transfer ultimate legal responsibility. For a Turkish battery exporter the practical question is contractual: who hosts the data, who enrols, and who submits.

At the border, a further distinction matters. For ESPR products, the unique registration identifier must be provided to customs for release for free circulation once the Registry is operational (Art. 15 of 2024/1781); this applies only once a delegated act requires a passport for that product. For battery passports, the Commission's FAQ (question 4.1) says the identifier shall not be entered in the electronic customs declaration, even though the passport must still be registered.

## The identity step: EU Login and an eIDAS qualified seal

Access starts with an EU Login account (user guide, Chapter 3). Enrolment locks the organisation's details into a PDF declaration, which the Commission seals and the applicant must countersign or seal offline and upload (user guide, Chapter 4).

For a legal person not required to be established in the Union, Article 4(2)(b) of 2026/1778 requires a qualified electronic seal issued by a qualified trust service provider pursuant to Regulation (EU) No 910/2014 (eIDAS), or an electronic attestation of attributes issued under Union law. A natural person in the same situation uses a qualified electronic signature under eIDAS, or an attestation of attributes (Art. 4(1)(b)). The guide points to the eIDAS trusted list of the EU and the EEA. A software-only certificate is not enough: the key must sit in a qualified device or a qualified remote signing service (user guide). The Ministry of Trade's 21 July 2026 notice states that the seal or signature must be issued by a QTSP in the EU.

A Turkish qualified e-imza is issued under Turkish law, not under eIDAS. The implementing regulation does not list accepted Turkish certificates. We do not name or recommend any QTSP. Verified status lasts until the identification means expire, and no longer than three years (Art. 4(4)). Enrolment can already be rehearsed in the test environment.

## The data and identifiers you need to have ready

The Registry records unique identifiers and the location where the passport is hosted; the complete data remain with the economic operator or its designated service provider (user guide, Chapter 6; Commission news, 20 July 2026; Art. 8(9) of 2026/1778). Automated checks at registration are not proof of product compliance (Art. 8(7); recital 16).

The **unique product identifier (UPI)** is mandatory at registration. In the user guide it is a URL, at most 2,000 characters, conforming to CEN-CENELEC JTC 24 standards, and it must resolve to the hosted passport data. A data carrier on the product, typically a QR code, encodes the UPI. For batteries, Article 77(3) requires compliance with specified ISO/IEC 15459 standards, or equivalent. After a successful registration the Registry generates a **unique registration identifier (URI)** (Art. 8(8) and 8(10) of 2026/1778). That communication is not deemed proof of compliance.

Registration is at model, batch or item level, as the applicable act requires. The user guide states that, for batteries, only item level is available and pre-selected. The ESPR also defines a **unique operator identifier** and a **unique facility identifier** (Arts. 2 and 12). The Ministry of Trade's technical page expected the Registry to hold these, with the UPI, the URI and the commodity code. For batteries, the first registration obligation is the unique identifier in Article 77(10).

On 16 November 2026 the Commission announced technical resources dated 30 October 2026, including an API integration guide and a semantic data guide, with features becoming available progressively in the test environment. The fourth Commission webinar on the battery DPP, on 26 November 2026, included a session on the Registry API and semantic data model (event page). As of the September 2026 user guide, successful battery registration was still unavailable because the semantic catalogue had not yet been defined. The November package prepares for 18 February 2027; it does not say that production registration is already working.

## What a Turkish exporter should do now

**Batteries (EV, LMT, and industrial batteries above 2 kWh).** Confirm what counts as the finished battery in your shipments (FAQ, section 3). Agree in writing with the EU importer who hosts the data, who enrols, and who submits the registration. If you will enrol yourself as the authorised operator, open an EU Login, obtain an eIDAS qualified seal or signature, and rehearse enrolment in the test environment. Assign item-level unique product identifiers that resolve to a hosted record, and collect the data points that the 19 November 2026 guidance marks as due in February 2027. See our [battery passport readiness](/en/solutions/battery-passport-readiness) page and the [battery passport data-chain report](/en/insights/report/battery-passport-data-supply-chain-9f541303).

**Steel, textiles and later groups.** There is no adopted ESPR delegated act as of 30 November 2026, so those dates remain indicative. As a rule, application begins at least 18 months after the delegated act enters into force. ESPR Article 4(4) allows earlier application in specified cases. See the [steel DPP article](/en/insights/steel-digital-product-passport-espr-turkiye), the [textile ecodesign readiness](/en/solutions/textile-ecodesign-readiness) page, the [ESPR textiles report](/en/insights/report/espr-textiles-after-destruction-ban-22b37a1c) and the [EU regulation calendar](/en/insights/eu-regulation-calendar).

## Open points to watch

- **Access to restricted battery data.** Article 77(9) of 2023/1542 required implementing acts by 18 August 2026. A draft was published on Have Your Say (initiative 16473) on 19 October 2026; feedback closed at midnight Brussels time on 16 November 2026 (98 responses). As of 30 November 2026 it had not been adopted; the Commission's DPP hub still listed this act in the first quarter of 2027.
- **The remaining two DPP standards.** References to the harmonised parts of six JTC 24 standards were published in July 2026 (Commission news, 20 July; DPP hub). CEN-CENELEC, on 15 July 2026, named eight standards and said six had already been cited. The two later texts are EN 18239 and EN 18246. The hub still pointed to a November 2026 decision; as of 30 November 2026 we found no Official Journal citation of them.
- **Iron and steel delegated act, and production registration of battery passports.** The steel act was still listed as indicative for the fourth quarter of 2026 and was not found as an adopted act on 30 November 2026. On whether battery registration already works in the Registry, see the semantic-catalogue caution above.

:::faq
### Is the Registry mandatory already?
The implementing regulation is in force and the Registry is operational, but as of the September 2026 user guide battery passports could not yet be registered because the semantic catalogue had not been defined. The first product-group obligation is 18 February 2027, for the batteries covered by Article 77(1) of 2023/1542. Other product groups depend on acts not yet adopted.
### Does the Registry store my product data?
No. It stores unique identifiers and registration metadata. The passport data remain with the economic operator or a designated service provider.
### Can a non-EU manufacturer register a battery passport?
It can enrol and, after eIDAS verification, use the Registry. For batteries, the Commission's FAQ (question 2.2) says registration has to be done by the economic operator that places the battery on the EU market. Written authorisation under Article 77(4) does not move that responsibility.
### Is a Turkish qualified e-signature enough?
The implementing regulation requires a qualified electronic seal or signature issued by a QTSP pursuant to eIDAS (Regulation (EU) No 910/2014). The user guide points to the EU/EEA trusted list; the Ministry of Trade states that the seal or signature must come from a QTSP in the EU. A Turkish e-imza is issued under Turkish law, not eIDAS.
### Does the unique registration identifier go in the customs declaration?
For ESPR products, Article 15 of 2024/1781 requires it to be provided to customs once the Registry is operational; this applies only once a delegated act requires a passport for that product. For battery passports, the Commission's FAQ (question 4.1) says it shall not be entered in the electronic customs declaration.
:::

:::sources Sources
- Commission Implementing Regulation (EU) 2026/1778 of 16 July 2026, OJ L, 2026/1778, 17 July 2026: https://eur-lex.europa.eu/eli/reg_impl/2026/1778/oj/eng (accessed 30 Nov 2026)
- European Commission, DG GROW, "The Digital Product Passport Registry is now live", 20 July 2026: https://single-market-economy.ec.europa.eu/news/digital-product-passport-registry-now-live-2026-07-20_en (accessed 30 Nov 2026)
- Regulation (EU) 2024/1781 of 13 June 2024 (ESPR), Arts 2, 10, 12, 13 and 15: https://eur-lex.europa.eu/eli/reg/2024/1781/2024-06-28/eng (accessed 30 Nov 2026)
- Regulation (EU) 2023/1542 of 12 July 2023 (Batteries Regulation), Art. 77: https://eur-lex.europa.eu/eli/reg/2023/1542/oj (accessed 30 Nov 2026)
- European Commission, Digital Product Passport hub (accessed 30 Nov 2026): https://single-market-economy.ec.europa.eu/single-market/digital-product-passport_en
- European Commission, "The DPP Registry" (accessed 30 Nov 2026): https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/dpp-registry_en
- European Commission, "Resources & documentation Digital Product Passport (DPP)" (accessed 30 Nov 2026): https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/resources-documentation_en
- European Commission, DG GROW Digital Solutions, "DPP Registry User Guide for Economic Operators", 16 Sep 2026: https://single-market-economy.ec.europa.eu/document/download/a71b5d30-ed8b-4c27-809d-757cf5e6030f_en?filename=dpp_registry_user_guide_for_economic_operators.pdf (accessed 30 Nov 2026)
- European Commission, "Commission publishes technical guidance to support implementation of the Digital Product Passport Registry", 16 Nov 2026: https://single-market-economy.ec.europa.eu/news/digital-product-passport-registry-technical-guidance-available-2026-11-16_en (accessed 30 Nov 2026)
- European Commission, technical guidelines dated 30 Oct 2026 (API integration guide, semantic data guide, service-account guide and self-hosted authentication guide), resources page (accessed 30 Nov 2026): https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/resources-documentation_en
- European Commission, "Guidance Document: Digital Batteries Passport – data points by category", version 4, 19 Nov 2026: https://single-market-economy.ec.europa.eu/document/download/cd1e5e6c-4a4a-4b99-995a-49eb6916187e_en?filename=Digital%20Batteries%20Passport%20-%20data%20point%20by%20category.pdf (accessed 30 Nov 2026)
- European Commission, "EU Digital Product Passport FAQ for Batteries", manuscript completed September 2026 (accessed 30 Nov 2026): https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/eu-digital-product-passport-faq-batteries_en
- European Commission, Have Your Say, initiative 16473, "Commission Implementing Regulation on access rights to certain parts of the battery passport", draft published 19 Oct 2026, feedback closed 16 Nov 2026: https://ec.europa.eu/info/law/better-regulation/have-your-say/initiatives/16473 (accessed 30 Nov 2026)
- European Commission, "EU Digital Product Passport for Batteries – fourth webinar", 26 Nov 2026: https://single-market-economy.ec.europa.eu/events/eu-digital-product-passport-batteries-fourth-webinar-2026-11-26_en (accessed 30 Nov 2026)
- T.C. Ticaret Bakanlığı, "AB Dijital Ürün Pasaportu Kayıt Sistemi (DPP Registry)", 21 July 2026: https://ticaret.gov.tr/urun-guvenligi/duyurular/ab-dijital-urun-pasaportu-kayit-sistemi-dpp-registry (accessed 30 Nov 2026)
- T.C. Ticaret Bakanlığı, "AB Dijital Ürün Pasaportu Kayıt Sistemi Uygulama Tüzüğü (AB/2026/1778)", 22 July 2026: https://ticaret.gov.tr/urun-guvenligi/duyurular/ab-dijital-urun-pasaportu-kayit-sistemi-uygulama-tuzugu-ab-2026-1778 (accessed 30 Nov 2026)
- T.C. Ticaret Bakanlığı, "Dijital Ürün Pasaportu (Digital Product Passport – DPP) Kayıt Sistemi'nin Kullanıma Açılmasına İlişkin Açıklama", 1 Sep 2026: https://ticaret.gov.tr/dis-iliskiler/yesil-mutabakat/duyurular/dijital-urun-pasaportu-digital-product-passport-dpp-kayit-sisteminin-kullanima-acilmasina-iliskin-aciklama (accessed 30 Nov 2026)
- T.C. Ticaret Bakanlığı, "Dijital Ürün Pasaportu" (accessed 30 Nov 2026): https://ticaret.gov.tr/urun-guvenligi/ab-teknik-mevzuat-uyumu/dijital-urun-pasaportu
- CEN and CENELEC, "Digital Product Passport, the cornerstone for the implementation of sustainability and circularity on the European Single Market", 15 July 2026: https://www.cencenelec.eu/news-events/news/2026/en-in-the-spotlight/2026-07-15-dpp/ (accessed 30 Nov 2026)
- Regulation (EU) No 910/2014 (eIDAS): https://eur-lex.europa.eu/eli/reg/2014/910/oj (accessed 30 Nov 2026)
:::
