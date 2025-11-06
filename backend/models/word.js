module.exports = (sequelize, DataTypes) => {
  const Word = sequelize.define('Word', {
    spanish: { type: DataTypes.STRING, allowNull: false },
    english: { type: DataTypes.STRING, allowNull: false },
    example: { type: DataTypes.TEXT, allowNull: true },
    category: { type: DataTypes.STRING, allowNull: true }
  }, {
    tableName: 'words',
    timestamps: true
  });
  return Word;
};