import { PLACEHOLDER_PHOTO } from '@/lib/listing-display';

export default function ListingCard({
  id = 'sample',
  title = '2018 Ford Mustang GT Fastback',
  engine = '5.0L V8',
  miles = '42,800',
  transmission = 'Manual',
  location = 'Austin, TX',
  price = '$32,900',
  image = PLACEHOLDER_PHOTO,
  featured = false,
  sold = false,
  detail,
  placeholder = false,
}: {
  id?: string;
  title?: string;
  engine?: string;
  miles?: string;
  transmission?: string;
  location?: string;
  price?: string;
  image?: string;
  featured?: boolean;
  sold?: boolean;
  detail?: string;
  placeholder?: boolean;
}) {
  return (
    <a className="card" href={`/listing/${id}`}>
      <div className="cardimage">
        <img src={image} alt={placeholder ? `Placeholder photo for ${title}` : title} />
        {featured && <span className="badge">FEATURED</span>}
        {sold && <span className="badge sold-badge">SOLD</span>}
        {placeholder && <span className="badge placeholder-badge">PLACEHOLDER</span>}
      </div>
      <div className="cardbody">
        <h3>{title}</h3>
        {detail ? <div className="muted">{detail}</div> : <><div className="muted">{engine}</div><div className="muted">{miles} mi · {transmission}</div></>}
        <div className="muted">{location}</div>
        <div className="price">{price}</div>
      </div>
    </a>
  );
}
