import type { AboutContent } from "@/types/about-content";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

// "Meet our team": a card per person (square photo, accent bar, name, role, short bio).
// With no people yet it shows the heading only.
export function AboutTeam({ team }: { team: AboutContent["team"] }) {
  return (
    <section className="ab-sec" id="ab-team" data-nav="light">
      <div className="wrap">
        <h2 className="h2 rv">{team.title}</h2>
        {team.members.length === 0 && <p className="ab-team-empty">{team.emptyNote}</p>}
        {team.members.length > 0 && (
          <ul className="ab-team rv">
            {team.members.map((member) => (
              <li key={member.name + member.role}>
                <div className="ab-team-photo">
                  {member.photo ? (
                    // Plain img: the photo comes from the Sanity CDN, which the site's CSP already allows.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={member.photo}
                      alt={member.name}
                      width={480}
                      height={480}
                      loading="lazy"
                    />
                  ) : (
                    <span aria-hidden="true">{initials(member.name)}</span>
                  )}
                </div>
                <h3>{member.name}</h3>
                <p className="ab-team-role">{member.role}</p>
                {member.bio && <p className="ab-team-bio">{member.bio}</p>}
                {member.linkedin && (
                  <a
                    className="ab-team-in"
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on LinkedIn`}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3V9.75Zm6.5 0h3.83v1.57h.06c.53-1 1.84-2.07 3.78-2.07 4.04 0 4.78 2.66 4.78 6.11v5.89h-4v-5.22c0-1.25-.02-2.85-1.74-2.85-1.74 0-2 1.36-2 2.76v5.31h-4V9.75Z" />
                    </svg>
                    LinkedIn
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
