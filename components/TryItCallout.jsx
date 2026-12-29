import Icon from "@/components/Icon";

// The early "see it run" box in a writing post: one primary action (the playground) and a smaller
// second link (the quickstart). Clicks are counted by Umami through the data-umami-event attributes.
export default function TryItCallout({ text, playground, quickstart, post }) {
  return (
    <aside className="try-it" aria-label="Try it">
      <p>{text}</p>
      <div className="try-it-actions">
        <a
          className="try-it-primary"
          href={playground}
          data-umami-event="writing-try"
          data-umami-event-post={post}
          data-umami-event-target="playground"
        >
          <Icon name="play" />Open the playground<Icon name="external" size={13} className="ext" />
        </a>
        <a
          href={quickstart}
          data-umami-event="writing-try"
          data-umami-event-post={post}
          data-umami-event-target="quickstart"
        >
          or follow the quickstart
        </a>
      </div>
    </aside>
  );
}
