#include "Tree.h"

Tree::Tree(CardCategory category, Species species, string name, Card* topCard, Card* leftCard, Card* rightCard, Card* bottomCard) :
    Card(category, species, name), topCard(topCard), leftCard(leftCard), rightCard(rightCard), bottomCard(bottomCard)
{}

Tree::Tree(CardCategory category, Species species, string name) :
    Card(category, species, name), topCard(nullptr), leftCard(nullptr), rightCard(nullptr), bottomCard(nullptr)
{}

Card* Tree::get_top()
{
    return topCard;
}

Card* Tree::get_left()
{
    return leftCard;
}
Card* Tree::get_right()
{
    return rightCard;
}
Card* Tree::get_bottom()
{
    return bottomCard;
}