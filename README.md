# Cedric Moudze Tatsum: Cloud, Infrastructure & Security Portfolio

**Senior Cloud & DevOps Engineer · Deputy IT Manager · Microsoft Certified Trainer (MCT)**
Microsoft Azure (AZ-305, AZ-104) · Fortinet network security · VMware · Modern Workplace · DevOps

🔗 **Live site: [cedric.namsoft.africa](https://cedric.namsoft.africa/)**

---

## About

This repository hosts my professional portfolio: 12 years in IT, from network administration to Microsoft Azure, network security and DevOps.

I am currently Deputy IT Manager at CFAO Consumer (Carrefour Cameroon). I run the infrastructure of 8 sites and have led the IT department three times as acting IT Manager, which covers a 5-person team, the budget, vendors, contracts and executive reporting.

Each project in the portfolio is a case study in four steps:

| Step | What it shows |
| --- | --- |
| **Problem** | The business or technical situation that needed solving |
| **Evaluation** | How the options were assessed and the approach chosen |
| **Deployment** | What was built, configured or migrated, and with which tools |
| **Result** | The measured outcome |

Every case study includes an architecture or flow diagram. Where a percentage reduction was measured, it also shows a before/after comparison.

## Case studies

| Project | Key result | Stack |
| --- | --- | --- |
| [Modernizing a multi-site retail estate](https://cedric.namsoft.africa/#case-cfao-modernization) | 500+ workstations to Windows 11, 200+ servers to vSphere 8, zero downtime | Intune, MECM, VMware vSphere |
| [Veeam backup strategy](https://cedric.namsoft.africa/#case-cfao-backup) | RTO reduced by 40% | Veeam, disaster recovery |
| [Proactive monitoring](https://cedric.namsoft.africa/#case-cfao-monitoring) | 99.9% infrastructure availability | Zabbix, GLPI, Active Directory |
| [Enterprise Wi-Fi with 802.1X](https://cedric.namsoft.africa/#case-cfao-wifi) | Per-user access design, 4 vendors compared (in progress) | 802.1X, PKI, Zero Trust |
| [POS data for a fiscal audit](https://cedric.namsoft.africa/#case-cfao-audit) | ~30,000 XML files turned into audit-ready datasets | Python, Power BI, DAX |
| [Azure adoption with IaC](https://cedric.namsoft.africa/#case-phoenix-azure) | Provisioning time reduced by 70% | Azure, Terraform, ARM, ExpressRoute |
| [Windows as a Service](https://cedric.namsoft.africa/#case-phoenix-waas) | 500+ endpoints under managed servicing | MECM, Intune, Microsoft 365 |
| [Identity and perimeter hardening](https://cedric.namsoft.africa/#case-phoenix-security) | Tiered AD with PAW, 500+ endpoints protected | Active Directory, FortiGate, FortiNAC |
| [Container terminal network segmentation](https://cedric.namsoft.africa/#case-rtc-network) | 95% unauthorized access blocked, WAN latency −30% | SD-WAN, VLAN, Fortinet IPS |
| [From POC to production DevOps](https://cedric.namsoft.africa/#case-devops-platform) | Deployment time cut from days to hours | Kubernetes, Azure DevOps, SonarQube |
| [Fintech office network security](https://cedric.namsoft.africa/#case-bia-security) | Internet-borne threats reduced by 60% | FortiGate, MikroTik QoS |
| [Microsoft & VMware pre-sales](https://cedric.namsoft.africa/#case-house-presales) | Internal promotion after one year | Pre-sales, solution sizing |
| [Client migrations to Azure](https://cedric.namsoft.africa/#case-namsoft-cloud) | Ongoing missions as a Microsoft CSP partner | Azure, SQL Server, CSP |
| [Client-first support](https://cedric.namsoft.africa/#case-paness-support) | 95% customer satisfaction across 50+ clients | Windows Server, Active Directory |
| [Real-time network alerting](https://cedric.namsoft.africa/#case-acms-alerting) | 99.5% availability, response time −50% | Monitoring, alerting |

## Certifications

- [Microsoft Certified: Azure Solutions Architect Expert (AZ-305), 2024](https://learn.microsoft.com/api/credentials/share/en-us/cedric-moudze/67EBDDA6612D871A?sharingId=8248F18918F9B1D0)
- [Microsoft Certified: Azure Administrator Associate (AZ-104), 2024](https://learn.microsoft.com/api/credentials/share/en-us/cedric-moudze/D03FB07A49564457?sharingId=8248F18918F9B1D0)
- [Microsoft Certified Trainer (MCT), 2026](https://www.credly.com/badges/6d3ff087-1fe6-49ec-8bc3-44e6b413ef0a)
- [Microsoft Certified: AI Business Professional, 2026](https://learn.microsoft.com/api/credentials/share/en-us/cedric-moudze/8FA9903D4A3EF4BB?sharingId=8248F18918F9B1D0)
- [Microsoft Applied Skills: Implement identity and access management with Microsoft Entra, 2025](https://www.credly.com/badges/ebd9c8b5-e074-4d3b-baa1-71ec0a393801)
- All badges: [credly.com/users/moudze-tatsum-cedric](https://www.credly.com/users/moudze-tatsum-cedric)

**CV (PDF):** [Cedric-Moudze-Tatsum-CV.pdf](Cedric-Moudze-Tatsum-CV.pdf) · **Book a call:** [Calendly](https://calendly.com/cedtats/30min) · **WhatsApp:** [wa.me/237698389784](https://wa.me/237698389784)
- In progress: SC-500 (Cloud & AI Security Engineer), SC-300 (Identity and Access Administrator), AZ-400 (DevOps Engineer Expert)

## How the site is built

The portfolio is a single, dependency-free static page:

- **One file:** `index.html` holds the HTML, CSS and vanilla JavaScript. There is no framework, build step or tracking.
- **Data-driven:** roles, case studies and diagrams are stored as JavaScript arrays and rendered on load.
- **Diagrams in code:** architecture and flow diagrams are inline SVG, generated from a small node-and-edge description. They stay sharp at any zoom level and are easy to edit.
- **Deep links:** each case study has its own URL fragment (`#case-…`), so a single project can be shared directly.
- **Accessible and responsive:** semantic HTML, keyboard navigation, visible focus, light and dark themes, and layouts from phone to desktop.

## Repository structure

```text
.
├── index.html   # The full portfolio: content, styles, scripts and diagrams
└── README.md    # This file
```

## Run locally

No installation is needed. Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8080
# then open http://localhost:8080
```

## Deployment

The site is deployed with **GitHub Pages** from the `main` branch, root folder, at `https://cedricmoudze.github.io/portfolio/`.

The public address is `https://cedric.namsoft.africa`: a small Cloudflare Worker (`portfolio-relay`) fetches the GitHub Pages site and serves it there, so every push appears on both addresses within a few minutes.

It also runs unchanged on **Azure Static Web Apps** (Free plan), which adds a global CDN, automatic TLS and custom domains.

## Contact

- **LinkedIn:** [linkedin.com/in/cedricmoudze](https://www.linkedin.com/in/cedricmoudze/)
- **Email:** cedtats@outlook.com
- **Location:** Douala, Cameroon. Open to remote work and relocation worldwide
- **Languages:** English and French

Open to senior cloud, infrastructure, network security and IT management roles, remote or with relocation worldwide, and to Microsoft training engagements.

---

© Cedric Moudze Tatsum. All rights reserved. The content and case studies describe my own professional experience; please do not reuse them without permission.
