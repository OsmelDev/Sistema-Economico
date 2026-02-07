const EmptyCell = () => {
  return (
    <tr className="hover:bg-blue-50 transition-colors duration-150">
      <td className="text-center font-bold whitespace-nowrap">
        <span className=" text-sm  text-gray-900">-</span>
      </td>
      <td className="text-center font-bold border-x border-gray-200 whitespace-nowrap">
        -
      </td>
      <td className="text-center font-bold border-x border-gray-200 whitespace-nowrap">
        -
      </td>
      <td className="text-center font-bold border-x border-gray-200 whitespace-nowrap">
        -
      </td>
      <td className="text-center font-bold border-x border-gray-200 whitespace-nowrap">
        -
      </td>
      <td className="flex items-center justify-center">
        <button className=" text-black font-bold  transition-all duration-300 flex justify-center items-center gap-2 cursor-pointer">
          -
        </button>
      </td>
    </tr>
  );
};

export default EmptyCell;
