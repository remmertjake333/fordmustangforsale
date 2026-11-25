export default function ListingCard({ id = 'demo', title = '2005 Ford Excursion Limited 4x4', engine = '6.0L Power Stroke Diesel', miles = '142,000', transmission = 'Automatic', location = 'Grand Prairie, TX', price = '$29,500', image = '/excursion-placeholder.svg', featured = false, sold = false, detail }: { id?: string; title?: string; engine?: string; miles?: string; transmission?: string; location?: string; price?: string; image?: string; featured?: boolean; sold?: boolean; detail?: string }) {
  return (
    <a className="card" href={`/listing/${id}`}>
      <div className="cardimage"><img src={image} alt={title} />{featured && <span className="badge">FEATURED</span>}{sold && <span className="badge sold-badge">SOLD</span>}</div>
      <div className="cardbody">
        <h3>{title}</h3>
        {detail ? <div className="muted">{detail}</div> : <><div className="muted">{engine}</div><div className="muted">{miles} mi · {transmission}</div></>}
        <div className="muted">{location}</div>
        <div className="price">{price}</div>
      </div>
    </a>
  );
}
