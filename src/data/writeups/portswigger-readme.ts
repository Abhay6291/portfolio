export const PORTSWIGGER_README = String.raw`# PortSwigger Web Security Academy: My Learning Notes

Status: In progress

My notes, write-ups, and takeaways while working through the free [Web Security Academy](https://portswigger.net/web-security) by PortSwigger.

I'm documenting this to deepen my understanding of how web vulnerabilities work, how to find them, and how to fix them. All write-ups are in my own words and focus on the reasoning behind each lab rather than just the final answer.

## Progress

| Topic | Labs Completed | Notes |
| --- | --- | --- |
| Authentication | 7 / 14 | In progress |
| SQL Injection | 0 / 18 | Upcoming |
| Cross-Site Scripting (XSS) | 0 / 30 | Planned |
| CSRF | 0 / 12 | Planned |
| Access Control | 0 / 13 | Planned |
| SSRF | 0 / 7 | Planned |
| File Upload | 0 / 7 | Planned |
| JWT | | Planned |
| API Testing | | Planned |
| Business Logic | | Planned |

---

## Repository Structure

` + '```text' + `
portswigger-web-security/
├── README.md
└── authentication/
    ├── README.md        # Topic overview and key concepts
    ├── 01-lab-name.md   # Individual lab write-ups
    └── images/          # Screenshots
` + '```' + `

Each topic folder has a ` + '`README.md`' + ` summarising the vulnerability class, followed by one write-up per lab.

## How Each Write-up Is Structured

- **Vulnerability summary**: what is broken and why
- **Approach**: how I spotted the flaw, including dead ends
- **Steps**: what I did, at a high level
- **Tools used**: Burp Suite modules and anything else
- **Key takeaways**: what I'd look for in a real application
- **Remediation**: how a developer should fix it

## Tools

- Burp Suite Community Edition
- Browser developer tools

## Goals

- Build a solid foundation in web application security
- Practice a repeatable testing methodology
- Prepare for bug bounty hunting and security certifications (such as BSCP)

## Disclaimer

These notes are for educational purposes. All testing was done on PortSwigger's intentionally vulnerable lab environments. Only test systems you own or have explicit permission to test.

## Credits

Labs and learning material by [PortSwigger Web Security Academy](https://portswigger.net/web-security). This repo is not affiliated with or endorsed by PortSwigger.

## Connect

- LinkedIn: [linkedin.com/in/abhay-ingale1](https://www.linkedin.com/in/abhay-ingale1)
- GitHub: [github.com/Abhay6291](https://github.com/Abhay6291)
`;
