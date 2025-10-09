// src/controllers/boardController.js
import Board from '../models/Board.js';
import Task from '../models/Task.js';

export const getBoardsForProject = async (req, res) => {
  try {
    const boards = await Board.find({ project: req.params.projectId }).sort('position');
    res.json(boards);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to get boards' });
  }
};

export const createBoard = async (req, res) => {
  try {
    const board = new Board({
      project: req.params.projectId,
      name: req.body.name,
      position: req.body.position || 0
    });
    await board.save();
    res.json(board);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create board' });
  }
};

export const updateBoard = async (req, res) => {
  try {
    const { boardId } = req.params;
    const updates = req.body;
    
    const board = await Board.findByIdAndUpdate(
      boardId, 
      updates, 
      { new: true, runValidators: true }
    );
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }
    
    res.json(board);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update board' });
  }
};

export const deleteBoard = async (req, res) => {
  try {
    const { boardId } = req.params;
    
    // First delete all tasks in this board
    await Task.deleteMany({ board: boardId });
    
    // Then delete the board
    const board = await Board.findByIdAndDelete(boardId);
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }
    
    res.json({ message: 'Board and all its tasks deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete board' });
  }
};
