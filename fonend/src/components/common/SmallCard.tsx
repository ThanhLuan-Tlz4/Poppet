interface SmallCardProps {
  name: string;
  avatar_url: string;
  onClick?: () => void;
}

const SmallCard = ({ name, avatar_url, onClick }: SmallCardProps) => {
  return (
    <div
      onClick={onClick}
      className="flex flex-col items-center justify-center 
                 w-[160px] h-[140px] bg-white rounded-2xl shadow-sm 
                 hover:shadow-md cursor-pointer transition-all"
    >
      <img
        src={avatar_url}
        alt={name}
        className="w-full h-full object-contain rounded-full mb-2"
      />
      <p className="text-sm font-medium text-gray-700">{name}</p>
    </div>
  );
};

export default SmallCard;