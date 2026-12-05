#include "Tree.h"

Tree::Tree(CardCategory category, Species species) : Card(category, species){}

// SETTERS
void Tree::set_top(Card* card)
{
    topCard.push_back(card);
}

void Tree::set_left(Card* card)
{
    leftCard.push_back(card);
}

void Tree::set_right(Card* card)
{
    rightCard.push_back(card);
}

void Tree::set_bottom(Card* card)
{
    bottomCard.push_back(card);
}


// GETTERS
vector<Card*> Tree::get_top() const
{
    return topCard;
}

vector<Card*> Tree::get_left() const
{
    return leftCard;
}

vector<Card*> Tree::get_right() const
{
    return rightCard;
}

vector<Card*> Tree::get_bottom() const
{
    return bottomCard;
}

int Tree::get_attached_count() const
{
    int count = 0;

    count += topCard.size();
    count += leftCard.size();
    count += rightCard.size();
    count += bottomCard.size();
    
    return count;
}

vector<Card*> Tree::get_attached_cards() const
{
    vector<Card*> cards;

    cards.insert(cards.end(), topCard.begin(), topCard.end());
    cards.insert(cards.end(), leftCard.begin(), leftCard.end());
    cards.insert(cards.end(), rightCard.begin(), rightCard.end());
    cards.insert(cards.end(), bottomCard.begin(), bottomCard.end());

    return cards;
}

bool Tree::is_fully_occupied() const
{
    return !topCard.empty() && !bottomCard.empty() && !leftCard.empty() && !rightCard.empty();
}